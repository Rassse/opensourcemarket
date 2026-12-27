import pytest
import requests
import os
import uuid

# Here Rasmus learnt about fixtures and requests in python
# https://docs.pytest.org/en/stable/explanation/fixtures.html
# https://www.w3schools.com/python/ref_requests_post.asp

url = os.getenv("API_BASE_URL", "http://localhost:8080/api/v1")


# test connection

@pytest.fixture
def client():
    with requests.Session() as session:
        yield session


def test_list_requests(client):
    response = client.get(f"{url}/delivery-requests", params={"region": "Finland"}, timeout=5)
    assert response.status_code == 200


NEW_REQUEST = {
    "publisher_id": "1", "title": "Test parcel", "description": "Created by a test",
    "post_type": "pickup", "product_category": "other", "offered_price": 5,
    "pickup_city": "Helsinki", "pickup_address": "Test Street 1",
    "destination_city": "Espoo", "destination_address": "Test Street 2",
    "available_from": "2026-01-01", "available_until": "2026-01-02",
}
FINLAND = {"region": "Finland"}


@pytest.fixture
def created(client):
    response = client.post(f"{url}/delivery-requests", params=FINLAND, json=NEW_REQUEST, timeout=5)
    assert response.status_code == 201
    request_id = response.json()["request_id"]
    yield request_id
    client.delete(f"{url}/delivery-requests/{request_id}", params=FINLAND, timeout=5)


def listed_ids(client):
    response = client.get(f"{url}/delivery-requests", params=FINLAND, timeout=5)
    return [item["request_id"] for item in response.json()]


def test_create_request(client, created):
    assert created in listed_ids(client)


def test_create_rejects_invalid_input(client):
    response = client.post(f"{url}/delivery-requests", params=FINLAND, json={}, timeout=5)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_accept_request_only_once(client, created):
    accept_url = f"{url}/delivery-requests/{created}/accept"
    first = client.post(accept_url, params=FINLAND, json={"user_id": "1"}, timeout=5)
    assert first.status_code == 200
    assert first.json()["status"] == "assigned"
    second = client.post(accept_url, params=FINLAND, json={"user_id": "1"}, timeout=5)
    assert second.status_code == 409
    assert created not in listed_ids(client)


def test_delete_request(client, created):
    client.post(f"{url}/delivery-requests/{created}/accept", params=FINLAND, json={"user_id": "1"}, timeout=5)
    request_url = f"{url}/delivery-requests/{created}"
    assert client.delete(request_url, params=FINLAND, timeout=5).status_code == 204
    assert client.delete(request_url, params=FINLAND, timeout=5).status_code == 404
    assert created not in listed_ids(client)
