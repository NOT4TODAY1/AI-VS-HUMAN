from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import torch.nn as nn
from torch.nn.utils.rnn import pack_padded_sequence, pad_packed_sequence
from transformers import BertTokenizer

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model Architecture (must match training) ──────────────────────────────────
class LSTMClassifier(nn.Module):
    def __init__(self, vocab_size, embedding_dim, hidden_dim, output_dim,
                 n_layers, dropout, pad_idx):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embedding_dim, padding_idx=pad_idx)
        self.lstm = nn.LSTM(embedding_dim, hidden_dim, num_layers=n_layers,
                            batch_first=True, dropout=dropout if n_layers > 1 else 0)
        self.fc = nn.Linear(hidden_dim, output_dim)
        self.dropout = nn.Dropout(dropout)

    def forward(self, text, text_lengths):
        embedded = self.dropout(self.embedding(text))
        packed = pack_padded_sequence(embedded, text_lengths.cpu(),
                                      batch_first=True, enforce_sorted=False)
        _, (hidden, _) = self.lstm(packed)
        hidden = self.dropout(hidden[-1])
        return self.fc(hidden)

# ── Load model ────────────────────────────────────────────────────────────────
import os

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
TOKENIZER = BertTokenizer.from_pretrained("bert-base-uncased")

OUTPUT_DIM = 1
DROPOUT = 0.5
PAD_IDX = TOKENIZER.pad_token_id


def build_model_from_state(state_dict, pad_idx, output_dim=1, dropout=0.5):
    vocab_size = state_dict["embedding.weight"].size(0)
    embedding_dim = state_dict["embedding.weight"].size(1)
    hidden_dim = state_dict["lstm.weight_hh_l0"].size(1)
    lstm_layers = [int(k.split("_l")[-1].split(".")[0]) for k in state_dict.keys() if k.startswith("lstm.weight_ih_l")]
    n_layers = max(lstm_layers) + 1 if lstm_layers else 1

    m = LSTMClassifier(vocab_size, embedding_dim, hidden_dim,
                       output_dim, n_layers, dropout, pad_idx)
    m.load_state_dict(state_dict)
    return m

model = None

state_path = "lstm_classifier_state.pth"
full_path = "lstm_classifier.pth"

if os.path.exists(state_path):
    try:
        state = torch.load(state_path, map_location=DEVICE)
        model = build_model_from_state(state, PAD_IDX, OUTPUT_DIM, DROPOUT)
        print("✅ Loaded state dict")
    except Exception as e:
        print(f"State dict failed ({e}) — trying strict=False then full model...")
        try:
            model = build_model_from_state(state, PAD_IDX, OUTPUT_DIM, DROPOUT)
            model.load_state_dict(state, strict=False)
            print("✅ Loaded state dict with strict=False")
        except Exception as e2:
            print(f"Strict False state load failed ({e2})")

if model is None and os.path.exists(full_path):
    try:
        loaded = torch.load(full_path, map_location=DEVICE)
        if isinstance(loaded, nn.Module):
            model = loaded
        elif isinstance(loaded, dict):
            model = build_model_from_state(loaded, PAD_IDX, OUTPUT_DIM, DROPOUT)
        print("✅ Loaded full model")
    except Exception as e:
        print(f"Full model load failed ({e})")

if model is None:
    raise RuntimeError("No usable model found. Ensure lstm_classifier_state.pth or lstm_classifier.pth exists and is compatible.")

model.to(DEVICE)
model.eval()

MAX_LEN = 512

# ── Inference helper ──────────────────────────────────────────────────────────
def predict(text: str):
    tokens = TOKENIZER.encode(text, add_special_tokens=True,
                               max_length=MAX_LEN, truncation=True)
    length = len(tokens)
    tensor = torch.tensor([tokens], dtype=torch.long).to(DEVICE)
    lengths = torch.tensor([length], dtype=torch.long)

    with torch.no_grad():
        logit = model(tensor, lengths).squeeze(1)
        prob_ai = torch.sigmoid(logit).item()

    label = "AI" if prob_ai >= 0.5 else "Human"
    confidence = prob_ai if prob_ai >= 0.5 else 1 - prob_ai
    return label, round(confidence * 100, 2)

# ── Routes ────────────────────────────────────────────────────────────────────
class TextRequest(BaseModel):
    text: str

@app.post("/predict")
def classify(req: TextRequest):
    if not req.text.strip():
        return {"error": "Text is empty"}
    label, confidence = predict(req.text)
    return {"label": label, "confidence": confidence}

@app.get("/health")
def health():
    return {"status": "ok"}