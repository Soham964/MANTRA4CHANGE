from pydantic import BaseModel
from typing import Any
from typing import Optional
from uuid import UUID

class DistrictBase(BaseModel):
    name: str
    region: Optional[str]

class DistrictCreate(DistrictBase):
    pass

class DistrictRead(DistrictBase):
    id: UUID

    class Config:
        orm_mode = True

class HealthPing(BaseModel):
    status: str
    message: str
    db: bool | None = None
