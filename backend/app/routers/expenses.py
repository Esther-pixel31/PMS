import uuid
from fastapi import APIRouter, HTTPException, Query

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.models.expense import Expense
from app.models.property import Property
from app.schemas.expense import ExpenseCreate, ExpenseUpdate, ExpenseRead

router = APIRouter(prefix="/expenses", tags=["expenses"])


@router.get("/", response_model=list[ExpenseRead])
def list_expenses(db: DbSession, org: CurrentOrg, property_id: uuid.UUID | None = Query(default=None)):
    query = db.query(Expense).filter(Expense.organization_id == org.id)
    if property_id:
        query = query.filter(Expense.property_id == property_id)
    return query.order_by(Expense.expense_date.desc()).all()


@router.get("/{expense_id}", response_model=ExpenseRead)
def get_expense(expense_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    expense = db.query(Expense).filter(Expense.id == expense_id, Expense.organization_id == org.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@router.post("/", response_model=ExpenseRead, status_code=201)
def create_expense(payload: ExpenseCreate, db: DbSession, org: CurrentOrg):
    prop = db.query(Property).filter(Property.id == payload.property_id, Property.organization_id == org.id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    expense = Expense(**payload.model_dump(), organization_id=org.id)
    return save(db, expense)


@router.put("/{expense_id}", response_model=ExpenseRead)
def update_expense(expense_id: uuid.UUID, payload: ExpenseUpdate, db: DbSession, org: CurrentOrg):
    expense = db.query(Expense).filter(Expense.id == expense_id, Expense.organization_id == org.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(expense, field, value)
    return save(db, expense)


@router.delete("/{expense_id}", status_code=204)
def delete_expense(expense_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    expense = db.query(Expense).filter(Expense.id == expense_id, Expense.organization_id == org.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()