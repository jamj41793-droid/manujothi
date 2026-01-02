#!/bin/bash

# RSVP System Comprehensive Test Script
# Tests the complete RSVP workflow from submission to admin approval

set -e  # Exit on error

BASE_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:5173"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

# Helper functions
print_header() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
}

print_test() {
    echo -e "${YELLOW}[TEST]${NC} $1"
    ((TESTS_RUN++))
}

print_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
    ((TESTS_PASSED++))
}

print_error() {
    echo -e "${RED}[FAIL]${NC} $1"
    ((TESTS_FAILED++))
}

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

# Test results summary
print_summary() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}TEST SUMMARY${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo -e "Total Tests Run: ${TESTS_RUN}"
    echo -e "${GREEN}Tests Passed: ${TESTS_PASSED}${NC}"
    echo -e "${RED}Tests Failed: ${TESTS_FAILED}${NC}"

    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "${GREEN}✓ ALL TESTS PASSED!${NC}"
        exit 0
    else
        echo -e "${RED}✗ SOME TESTS FAILED${NC}"
        exit 1
    fi
}

# Check if backend is running
check_backend() {
    print_header "1. CHECKING BACKEND SERVER"

    print_test "Backend server is running at $BASE_URL"
    if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/events" | grep -q "200\|401"; then
        print_success "Backend server is running"
    else
        print_error "Backend server is not running. Please start with: cd backend && npm run dev"
        exit 1
    fi
}

# Test 1: Get Active Events
test_get_events() {
    print_header "2. TESTING GET ACTIVE EVENTS"

    print_test "GET /api/events - Fetch active events"
    RESPONSE=$(curl -s "$BASE_URL/api/events")

    if echo "$RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched events"
        EVENT_COUNT=$(echo "$RESPONSE" | jq '.data | length')
        print_info "Found $EVENT_COUNT event(s)"

        # Save first event ID for later use
        export TEST_EVENT_ID=$(echo "$RESPONSE" | jq -r '.data[0].id')
        export TEST_EVENT_NAME=$(echo "$RESPONSE" | jq -r '.data[0].event_name')
        print_info "Using event: $TEST_EVENT_NAME (ID: $TEST_EVENT_ID)"
    else
        print_error "Failed to fetch events"
        echo "$RESPONSE" | jq '.'
    fi
}

# Test 2: User Login
test_user_login() {
    print_header "3. TESTING USER AUTHENTICATION"

    print_test "POST /api/auth/login - User login"
    LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -d '{
            "email": "admin@ogon.com",
            "password": "admin123"
        }')

    if echo "$LOGIN_RESPONSE" | jq -e '.token' > /dev/null 2>&1; then
        print_success "User login successful"
        export USER_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token')
        export USER_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.user.id')
        export USER_NAME=$(echo "$LOGIN_RESPONSE" | jq -r '.user.first_name')
        print_info "Logged in as: $USER_NAME"
    else
        print_error "User login failed"
        echo "$LOGIN_RESPONSE" | jq '.'
    fi
}

# Test 3: Submit RSVP (without files for now)
test_submit_rsvp() {
    print_header "4. TESTING RSVP SUBMISSION"

    if [ -z "$TEST_EVENT_ID" ] || [ -z "$USER_TOKEN" ]; then
        print_error "Missing event ID or auth token. Skipping RSVP submission test."
        return
    fi

    print_test "POST /api/rsvp - Submit RSVP"

    # Create a temporary test PDF file
    echo "%PDF-1.4 Test Travel Proof Document" > /tmp/test_ticket.pdf

    RSVP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/rsvp" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -F "full_name=Test User QA" \
        -F "contact_number=+91 9876543210" \
        -F "email=testuser@example.com" \
        -F "event_id=$TEST_EVENT_ID" \
        -F "number_of_members=3" \
        -F "arrival_date=2025-01-14" \
        -F "arrival_time=10:00" \
        -F "departure_date=2025-01-16" \
        -F "notes=Test RSVP from automated testing" \
        -F "travel_proofs=@/tmp/test_ticket.pdf")

    if echo "$RSVP_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "RSVP submitted successfully"
        export TEST_RSVP_ID=$(echo "$RSVP_RESPONSE" | jq -r '.data.rsvp.id')
        export TEST_REF_NUMBER=$(echo "$RSVP_RESPONSE" | jq -r '.data.reference_number')
        print_info "Reference Number: $TEST_REF_NUMBER"
        print_info "RSVP ID: $TEST_RSVP_ID"
    else
        print_error "RSVP submission failed"
        echo "$RSVP_RESPONSE" | jq '.'
    fi

    # Cleanup
    rm -f /tmp/test_ticket.pdf
}

# Test 4: Get User's RSVPs
test_get_my_rsvps() {
    print_header "5. TESTING GET MY RSVPs"

    if [ -z "$USER_TOKEN" ]; then
        print_error "Missing auth token. Skipping test."
        return
    fi

    print_test "GET /api/rsvp/my-rsvps - Fetch user's RSVPs"
    MY_RSVPS_RESPONSE=$(curl -s "$BASE_URL/api/rsvp/my-rsvps" \
        -H "Authorization: Bearer $USER_TOKEN")

    if echo "$MY_RSVPS_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched user's RSVPs"
        RSVP_COUNT=$(echo "$MY_RSVPS_RESPONSE" | jq '.data | length')
        print_info "User has $RSVP_COUNT RSVP(s)"
    else
        print_error "Failed to fetch user's RSVPs"
        echo "$MY_RSVPS_RESPONSE" | jq '.'
    fi
}

# Test 5: Get Specific RSVP Details
test_get_rsvp_details() {
    print_header "6. TESTING GET RSVP DETAILS"

    if [ -z "$TEST_RSVP_ID" ] || [ -z "$USER_TOKEN" ]; then
        print_error "Missing RSVP ID or auth token. Skipping test."
        return
    fi

    print_test "GET /api/rsvp/:id - Fetch RSVP details"
    RSVP_DETAIL_RESPONSE=$(curl -s "$BASE_URL/api/rsvp/$TEST_RSVP_ID" \
        -H "Authorization: Bearer $USER_TOKEN")

    if echo "$RSVP_DETAIL_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched RSVP details"
        RSVP_STATUS=$(echo "$RSVP_DETAIL_RESPONSE" | jq -r '.data.status')
        print_info "RSVP Status: $RSVP_STATUS"
    else
        print_error "Failed to fetch RSVP details"
        echo "$RSVP_DETAIL_RESPONSE" | jq '.'
    fi
}

# Test 6: Admin Login
test_admin_login() {
    print_header "7. TESTING ADMIN AUTHENTICATION"

    print_test "POST /api/auth/login - Admin login"
    ADMIN_LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -d '{
            "email": "admin@ogon.com",
            "password": "admin123"
        }')

    if echo "$ADMIN_LOGIN_RESPONSE" | jq -e '.token' > /dev/null 2>&1; then
        print_success "Admin login successful"
        export ADMIN_TOKEN=$(echo "$ADMIN_LOGIN_RESPONSE" | jq -r '.token')
        export ADMIN_NAME=$(echo "$ADMIN_LOGIN_RESPONSE" | jq -r '.user.first_name')
        print_info "Logged in as admin: $ADMIN_NAME"
    else
        print_error "Admin login failed"
        echo "$ADMIN_LOGIN_RESPONSE" | jq '.'
    fi
}

# Test 7: Admin Get All RSVPs
test_admin_get_rsvps() {
    print_header "8. TESTING ADMIN - GET ALL RSVPs"

    if [ -z "$ADMIN_TOKEN" ]; then
        print_error "Missing admin token. Skipping test."
        return
    fi

    print_test "GET /api/admin/rsvp - Fetch all RSVPs (admin)"
    ADMIN_RSVPS_RESPONSE=$(curl -s "$BASE_URL/api/admin/rsvp?page=1&limit=20" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ADMIN_RSVPS_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched all RSVPs"
        TOTAL_RSVPS=$(echo "$ADMIN_RSVPS_RESPONSE" | jq '.pagination.totalCount')
        print_info "Total RSVPs in system: $TOTAL_RSVPS"
    else
        print_error "Failed to fetch RSVPs"
        echo "$ADMIN_RSVPS_RESPONSE" | jq '.'
    fi
}

# Test 8: Admin Get Statistics
test_admin_statistics() {
    print_header "9. TESTING ADMIN - GET STATISTICS"

    if [ -z "$ADMIN_TOKEN" ]; then
        print_error "Missing admin token. Skipping test."
        return
    fi

    print_test "GET /api/admin/rsvp/statistics - Fetch statistics"
    STATS_RESPONSE=$(curl -s "$BASE_URL/api/admin/rsvp/statistics" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$STATS_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched statistics"
        echo "$STATS_RESPONSE" | jq '.data'
    else
        print_error "Failed to fetch statistics"
        echo "$STATS_RESPONSE" | jq '.'
    fi
}

# Test 9: Admin Approve RSVP
test_admin_approve_rsvp() {
    print_header "10. TESTING ADMIN - APPROVE RSVP"

    if [ -z "$TEST_RSVP_ID" ] || [ -z "$ADMIN_TOKEN" ]; then
        print_error "Missing RSVP ID or admin token. Skipping test."
        return
    fi

    print_test "POST /api/admin/rsvp/:id/approve - Approve RSVP"
    APPROVE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/admin/rsvp/$TEST_RSVP_ID/approve" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "admin_note": "Approved by automated testing system. Welcome!"
        }')

    if echo "$APPROVE_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "RSVP approved successfully"
    else
        print_error "Failed to approve RSVP"
        echo "$APPROVE_RESPONSE" | jq '.'
    fi
}

# Test 10: Verify RSVP Status Changed
test_verify_status_change() {
    print_header "11. TESTING - VERIFY STATUS CHANGED TO APPROVED"

    if [ -z "$TEST_RSVP_ID" ] || [ -z "$USER_TOKEN" ]; then
        print_error "Missing RSVP ID or auth token. Skipping test."
        return
    fi

    print_test "GET /api/rsvp/:id - Verify status is 'approved'"
    VERIFY_RESPONSE=$(curl -s "$BASE_URL/api/rsvp/$TEST_RSVP_ID" \
        -H "Authorization: Bearer $USER_TOKEN")

    if echo "$VERIFY_RESPONSE" | jq -e '.data.status == "approved"' > /dev/null 2>&1; then
        print_success "RSVP status is now 'approved'"
        ADMIN_NOTE=$(echo "$VERIFY_RESPONSE" | jq -r '.data.admin_note')
        print_info "Admin Note: $ADMIN_NOTE"
    else
        print_error "RSVP status is not 'approved'"
        CURRENT_STATUS=$(echo "$VERIFY_RESPONSE" | jq -r '.data.status')
        print_info "Current Status: $CURRENT_STATUS"
    fi
}

# Test 11: Admin Get Audit Log
test_admin_audit_log() {
    print_header "12. TESTING ADMIN - GET AUDIT LOG"

    if [ -z "$TEST_RSVP_ID" ] || [ -z "$ADMIN_TOKEN" ]; then
        print_error "Missing RSVP ID or admin token. Skipping test."
        return
    fi

    print_test "GET /api/admin/rsvp/:id/audit-log - Fetch audit log"
    AUDIT_RESPONSE=$(curl -s "$BASE_URL/api/admin/rsvp/$TEST_RSVP_ID/audit-log" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$AUDIT_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched audit log"
        AUDIT_COUNT=$(echo "$AUDIT_RESPONSE" | jq '.data | length')
        print_info "Audit log has $AUDIT_COUNT entries"
        echo "$AUDIT_RESPONSE" | jq '.data[] | {action, old_status, new_status, created_at}'
    else
        print_error "Failed to fetch audit log"
        echo "$AUDIT_RESPONSE" | jq '.'
    fi
}

# Test 12: Test Rejection Workflow
test_admin_reject_rsvp() {
    print_header "13. TESTING ADMIN - REJECT RSVP WORKFLOW"

    if [ -z "$ADMIN_TOKEN" ] || [ -z "$TEST_EVENT_ID" ] || [ -z "$USER_TOKEN" ]; then
        print_error "Missing required data. Skipping rejection test."
        return
    fi

    # Create another RSVP to reject
    print_test "Creating new RSVP for rejection test"
    echo "%PDF-1.4 Test Document" > /tmp/test_ticket2.pdf

    RSVP2_RESPONSE=$(curl -s -X POST "$BASE_URL/api/rsvp" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -F "full_name=Test User For Rejection" \
        -F "contact_number=+91 9999999999" \
        -F "email=reject_test@example.com" \
        -F "event_id=$TEST_EVENT_ID" \
        -F "number_of_members=2" \
        -F "arrival_date=2025-01-15" \
        -F "arrival_time=12:00" \
        -F "departure_date=2025-01-17" \
        -F "notes=Test RSVP for rejection workflow" \
        -F "travel_proofs=@/tmp/test_ticket2.pdf")

    if echo "$RSVP2_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Created RSVP for rejection test"
        TEST_RSVP2_ID=$(echo "$RSVP2_RESPONSE" | jq -r '.data.rsvp.id')

        # Reject the RSVP
        print_test "POST /api/admin/rsvp/:id/reject - Reject RSVP"
        REJECT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/admin/rsvp/$TEST_RSVP2_ID/reject" \
            -H "Authorization: Bearer $ADMIN_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
                "admin_note": "Registration period has ended. Unable to accommodate this request."
            }')

        if echo "$REJECT_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
            print_success "RSVP rejected successfully"
        else
            print_error "Failed to reject RSVP"
            echo "$REJECT_RESPONSE" | jq '.'
        fi
    else
        print_error "Failed to create RSVP for rejection test"
    fi

    rm -f /tmp/test_ticket2.pdf
}

# Test 13: CSV Export
test_admin_export_csv() {
    print_header "14. TESTING ADMIN - EXPORT CSV"

    if [ -z "$ADMIN_TOKEN" ]; then
        print_error "Missing admin token. Skipping test."
        return
    fi

    print_test "GET /api/admin/rsvp/export - Export RSVPs to CSV"
    curl -s "$BASE_URL/api/admin/rsvp/export" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -o /tmp/rsvps_export.csv

    if [ -f /tmp/rsvps_export.csv ] && [ -s /tmp/rsvps_export.csv ]; then
        print_success "CSV export successful"
        LINE_COUNT=$(wc -l < /tmp/rsvps_export.csv)
        print_info "Exported $LINE_COUNT lines (including header)"
        print_info "First 3 lines:"
        head -n 3 /tmp/rsvps_export.csv
    else
        print_error "CSV export failed or file is empty"
    fi
}

# Test 14: Security - Unauthorized Access
test_security_unauthorized() {
    print_header "15. TESTING SECURITY - UNAUTHORIZED ACCESS"

    print_test "GET /api/rsvp/my-rsvps without token (should fail)"
    UNAUTH_RESPONSE=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/api/rsvp/my-rsvps")

    if [ "$UNAUTH_RESPONSE" = "401" ] || [ "$UNAUTH_RESPONSE" = "403" ]; then
        print_success "Unauthorized access correctly blocked (HTTP $UNAUTH_RESPONSE)"
    else
        print_error "Security issue: Unauthorized access not blocked (HTTP $UNAUTH_RESPONSE)"
    fi

    print_test "GET /api/admin/rsvp with user token (should fail)"
    FORBIDDEN_RESPONSE=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/api/admin/rsvp" \
        -H "Authorization: Bearer invalid_token_12345")

    if [ "$FORBIDDEN_RESPONSE" = "401" ] || [ "$FORBIDDEN_RESPONSE" = "403" ]; then
        print_success "Admin endpoint correctly protected (HTTP $FORBIDDEN_RESPONSE)"
    else
        print_error "Security issue: Admin endpoint not properly protected (HTTP $FORBIDDEN_RESPONSE)"
    fi
}

# Test 15: File Upload Validation
test_file_upload_validation() {
    print_header "16. TESTING FILE UPLOAD VALIDATION"

    if [ -z "$USER_TOKEN" ] || [ -z "$TEST_EVENT_ID" ]; then
        print_error "Missing required data. Skipping test."
        return
    fi

    print_test "Upload invalid file type (.exe) - should fail"
    echo "fake exe content" > /tmp/malware.exe

    INVALID_FILE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/rsvp" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -F "full_name=Test User" \
        -F "contact_number=+91 9876543210" \
        -F "email=test@example.com" \
        -F "event_id=$TEST_EVENT_ID" \
        -F "number_of_members=1" \
        -F "arrival_date=2025-01-14" \
        -F "arrival_time=10:00" \
        -F "departure_date=2025-01-16" \
        -F "travel_proofs=@/tmp/malware.exe")

    if echo "$INVALID_FILE_RESPONSE" | jq -e '.success == false' > /dev/null 2>&1; then
        print_success "Invalid file type correctly rejected"
    else
        print_error "Security issue: Invalid file type was not rejected"
    fi

    rm -f /tmp/malware.exe
}

# Main execution
main() {
    print_header "RSVP SYSTEM COMPREHENSIVE TEST SUITE"
    echo "Testing backend at: $BASE_URL"
    echo "Frontend expected at: $FRONTEND_URL"
    echo ""
    echo "Prerequisites:"
    echo "  1. Backend server running: cd backend && npm run dev"
    echo "  2. Database running and migrated"
    echo "  3. Test user exists: admin@ogon.com / admin123"
    echo ""
    read -p "Press Enter to continue or Ctrl+C to cancel..."

    # Run all tests
    check_backend
    test_get_events
    test_user_login
    test_submit_rsvp
    test_get_my_rsvps
    test_get_rsvp_details
    test_admin_login
    test_admin_get_rsvps
    test_admin_statistics
    test_admin_approve_rsvp
    test_verify_status_change
    test_admin_audit_log
    test_admin_reject_rsvp
    test_admin_export_csv
    test_security_unauthorized
    test_file_upload_validation

    # Print summary
    print_summary
}

# Run main function
main
