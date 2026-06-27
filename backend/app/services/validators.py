from typing import List
import pandas as pd


def validate_required_columns(df: pd.DataFrame, required: List[str]) -> List[str]:
    missing = [c for c in required if c not in df.columns]
    return missing


def coerce_types(df: pd.DataFrame, mapping: dict) -> pd.DataFrame:
    for col, typ in mapping.items():
        if col not in df.columns:
            continue
        try:
            if typ == 'int':
                df[col] = pd.to_numeric(df[col], errors='coerce').astype('Int64')
            elif typ == 'float':
                df[col] = pd.to_numeric(df[col], errors='coerce')
            elif typ == 'str':
                df[col] = df[col].astype(str)
        except Exception:
            pass
    return df
