import asyncio
import sys
import os
from pydantic import ValidationError
from beanie import PydanticObjectId

# Add backend to path
sys.path.append(os.getcwd())

from app.schemas.purchase import PurchaseCreate
from app.models.purchase import ItemType

def test_validation():
    print("🧪 Testing Pydantic Validation for Invalid IDs...")
    
    # 1. Test PurchaseCreate with Invalid ID
    try:
        PurchaseCreate(
            item_type=ItemType.book,
            item_id="invalid-id-string", # Should fail PydanticObjectId validation
            amount_paid=10.0,
            transaction_id="txn_123"
        )
        print("❌ PurchaseCreate ACCEPTED invalid ID (Failed)")
    except ValidationError as e:
        print("✅ PurchaseCreate REJECTED invalid ID (Passed)")
        # print(e)

    # 2. Test PurchaseCreate with Valid ID
    try:
        valid_id = str(PydanticObjectId())
        PurchaseCreate(
            item_type=ItemType.book,
            item_id=valid_id, # Should accept valid hex string and convert
            amount_paid=10.0,
            transaction_id="txn_456"
        )
        print("✅ PurchaseCreate ACCEPTED valid ID (Passed)")
    except ValidationError as e:
        print(f"❌ PurchaseCreate REJECTED valid ID: {e}")

if __name__ == "__main__":
    test_validation()
