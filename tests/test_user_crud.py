import requests
import pytest

BASE_URL = "http://localhost:5137/api/users"

@pytest.fixture(scope="module")
def user_data():
    return {
        "name": "Ivan Ivanov",
        "email": "ivan@example.com",
        "passwordHash": "hash123",
        "registrationDate": "2024-07-16T12:00:00Z",
        "isAdmin": False
    }

def test_user_crud(user_data):
    
    # 1. Create user
    resp = requests.post(BASE_URL, json=user_data)
    assert resp.status_code == 201
    user = resp.json()
    user_id = user["id"]

    # 2. Get user
    resp = requests.get(f"{BASE_URL}/{user_id}")
    assert resp.status_code == 200
    assert resp.json()["email"] == user_data["email"]

    # 3. Update user
    updated = user.copy()
    updated["name"] = "Ivan Ivanov Updated"
    updated["isAdmin"] = True
    resp = requests.put(f"{BASE_URL}/{user_id}", json=updated)
    assert resp.status_code == 204

    # 4. Get updated user
    resp = requests.get(f"{BASE_URL}/{user_id}")
    assert resp.status_code == 200
    assert resp.json()["name"] == "Ivan Ivanov Updated"
    assert resp.json()["isAdmin"] is True

    # 5. Delete user
    resp = requests.delete(f"{BASE_URL}/{user_id}")
    assert resp.status_code == 204

    # 6. Check user deleted
    resp = requests.get(f"{BASE_URL}/{user_id}")
    assert resp.status_code == 404
