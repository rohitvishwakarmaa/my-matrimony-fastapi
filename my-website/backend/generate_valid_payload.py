import asyncio
from app.core.database import init_db
from app.models.users import User

async def generate_payload():
    await init_db()
    
    # Fetch first 5 users
    users = await User.find_all().limit(5).to_list()
    
    if not users:
        print("No users found in database!")
        return

    payload = []
    for i, user in enumerate(users):
        payload.append({
            "user_id": str(user.id),
            "profile": {
                "full_name": f"Bulk User {i+1}",
                "gender": "male",
                "religion": "Hindu",
                "occupation": "Devotee Service"
            }
        })

    import json
    with open("valid_payload.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    print("Payload written to valid_payload.json")

if __name__ == "__main__":
    asyncio.run(generate_payload())
