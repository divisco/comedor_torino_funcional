import requests
import sys
from datetime import datetime
import json

class ComedorTorinoAPITester:
    def __init__(self, base_url="https://menu-dashboard-22.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected: {expected_status})"
                try:
                    error_data = response.json()
                    details += f", Response: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        self.run_test("API Root", "GET", "", 200)
        self.run_test("Health Check", "GET", "health", 200)

    def test_seed_data(self):
        """Test seeding initial data"""
        print("\n🌱 Testing Data Seeding...")
        success, response = self.run_test("Seed Data", "POST", "seed", 200)
        return success

    def test_menu_endpoints(self):
        """Test menu-related endpoints"""
        print("\n🍽️ Testing Menu Endpoints...")
        
        # Get all menu items
        success, menu_data = self.run_test("Get All Menu Items", "GET", "menu", 200)
        
        if success and menu_data:
            print(f"    Found {len(menu_data)} menu items")
            
            # Test category filtering
            self.run_test("Get Parrilla Items", "GET", "menu?category=parrilla", 200)
            self.run_test("Get Available Items Only", "GET", "menu?available_only=true", 200)
            
            # Test getting specific item
            if menu_data:
                first_item = menu_data[0]
                item_id = first_item['id']
                self.run_test("Get Specific Menu Item", "GET", f"menu/{item_id}", 200)
                
                # Test non-existent item
                self.run_test("Get Non-existent Item", "GET", "menu/non-existent-id", 404)
                
                return first_item
        
        return None

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication...")
        
        # Test login with correct credentials
        login_data = {
            "email": "admin@comedortorino.com",
            "password": "admin123"
        }
        
        success, response = self.run_test("Admin Login", "POST", "auth/login", 200, login_data)
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"    Token obtained: {self.token[:20]}...")
            
            # Test getting current user
            self.run_test("Get Current User", "GET", "auth/me", 200)
            
            return True
        
        # Test login with wrong credentials
        wrong_data = {
            "email": "admin@comedortorino.com",
            "password": "wrongpassword"
        }
        self.run_test("Login Wrong Password", "POST", "auth/login", 401, wrong_data)
        
        return False

    def test_admin_menu_operations(self, sample_item=None):
        """Test admin menu CRUD operations"""
        if not self.token:
            print("\n❌ Skipping admin tests - no authentication token")
            return
            
        print("\n👨‍💼 Testing Admin Menu Operations...")
        
        # Test creating new menu item
        new_item_data = {
            "name": "Test Plato",
            "description": "Plato de prueba para testing",
            "category": "parrilla",
            "price": 5000.0,
            "image_url": "https://images.unsplash.com/photo-1627947063935-55577ec3c2e1",
            "available": True
        }
        
        success, created_item = self.run_test("Create Menu Item", "POST", "menu", 200, new_item_data)
        
        if success and created_item:
            item_id = created_item['id']
            print(f"    Created item with ID: {item_id}")
            
            # Test updating the item
            update_data = {
                "price": 6000.0,
                "available": False
            }
            self.run_test("Update Menu Item", "PUT", f"menu/{item_id}", 200, update_data)
            
            # Test toggling availability
            self.run_test("Toggle Item Availability", "PATCH", f"menu/{item_id}/toggle-availability", 200)
            
            # Test deleting the item
            self.run_test("Delete Menu Item", "DELETE", f"menu/{item_id}", 200)
            
            # Test operations on non-existent item
            self.run_test("Update Non-existent Item", "PUT", "menu/non-existent-id", 404, update_data)
            self.run_test("Delete Non-existent Item", "DELETE", "menu/non-existent-id", 404)
        
        # Test unauthorized operations (without token)
        old_token = self.token
        self.token = None
        
        self.run_test("Unauthorized Create", "POST", "menu", 401, new_item_data)
        if sample_item:
            self.run_test("Unauthorized Update", "PUT", f"menu/{sample_item['id']}", 401, {"price": 1000})
            self.run_test("Unauthorized Delete", "DELETE", f"menu/{sample_item['id']}", 401)
        
        self.token = old_token

    def test_error_handling(self):
        """Test error handling scenarios"""
        print("\n🚨 Testing Error Handling...")
        
        # Test invalid endpoints
        self.run_test("Invalid Endpoint", "GET", "invalid-endpoint", 404)
        
        # Test malformed requests
        if self.token:
            # Invalid menu item data
            invalid_data = {
                "name": "",  # Empty name
                "price": "invalid"  # Invalid price type
            }
            self.run_test("Create Invalid Item", "POST", "menu", 422, invalid_data)

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Comedor Torino API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Test basic connectivity
        self.test_health_check()
        
        # Seed data if needed
        self.test_seed_data()
        
        # Test public endpoints
        sample_item = self.test_menu_endpoints()
        
        # Test authentication
        auth_success = self.test_auth_endpoints()
        
        # Test admin operations
        self.test_admin_menu_operations(sample_item)
        
        # Test error scenarios
        self.test_error_handling()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Show failed tests
        failed_tests = [t for t in self.test_results if not t['success']]
        if failed_tests:
            print(f"\n❌ Failed Tests ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = ComedorTorinoAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())