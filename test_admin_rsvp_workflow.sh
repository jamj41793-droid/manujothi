#!/bin/bash

# Admin Panel RSVP Workflow Test
# Tests complete end-to-end workflow: User submits → Admin receives → Admin approves

set -e

BASE_URL="http://localhost:3001"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

print_header() {
    echo ""
    echo -e "${BLUE}═══════════════════════════════════════════${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════${NC}"
    echo ""
}

print_test() {
    echo -e "${YELLOW}[TEST]${NC} $1"
    ((TESTS_RUN++))
}

print_success() {
    echo -e "${GREEN}[✓ PASS]${NC} $1"
    ((TESTS_PASSED++))
}

print_fail() {
    echo -e "${RED}[✗ FAIL]${NC} $1"
    ((TESTS_FAILED++))
}

print_info() {
    echo -e "${CYAN}[INFO]${NC} $1"
}

print_summary() {
    echo ""
    echo -e "${BLUE}═══════════════════════════════════════════${NC}"
    echo -e "${BLUE}  TEST SUMMARY${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════${NC}"
    echo -e "Total Tests: ${TESTS_RUN}"
    echo -e "${GREEN}Passed: ${TESTS_PASSED}${NC}"
    echo -e "${RED}Failed: ${TESTS_FAILED}${NC}"
    echo ""

    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "${GREEN}✓✓✓ ALL TESTS PASSED! ✓✓✓${NC}"
        exit 0
    else
        echo -e "${RED}✗✗✗ SOME TESTS FAILED ✗✗✗${NC}"
        exit 1
    fi
}

# Test 1: User Login
test_user_login() {
    print_header "STEP 1: USER LOGIN"

    print_test "Logging in as user (admin@ogon.com)"

    LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -d '{
            "email": "admin@ogon.com",
            "password": "admin123"
        }')

    if echo "$LOGIN_RESPONSE" | jq -e '.token' > /dev/null 2>&1; then
        export USER_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token')
        export USER_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.user.id')
        export USER_NAME=$(echo "$LOGIN_RESPONSE" | jq -r '.user.first_name')
        export USER_EMAIL=$(echo "$LOGIN_RESPONSE" | jq -r '.user.email')
        print_success "User logged in successfully"
        print_info "User: $USER_NAME ($USER_EMAIL)"
        print_info "Token: ${USER_TOKEN:0:20}..."
    else
        print_fail "User login failed"
        echo "$LOGIN_RESPONSE" | jq '.'
        exit 1
    fi
}

# Test 2: Get Active Events
test_get_events() {
    print_header "STEP 2: GET ACTIVE EVENTS"

    print_test "Fetching active events"

    EVENTS_RESPONSE=$(curl -s "$BASE_URL/api/events")

    if echo "$EVENTS_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched events"
        export EVENT_COUNT=$(echo "$EVENTS_RESPONSE" | jq '.data | length')

        if [ "$EVENT_COUNT" -gt 0 ]; then
            export TEST_EVENT_ID=$(echo "$EVENTS_RESPONSE" | jq -r '.data[0].id')
            export TEST_EVENT_NAME=$(echo "$EVENTS_RESPONSE" | jq -r '.data[0].event_name')
            print_info "Found $EVENT_COUNT event(s)"
            print_info "Using event: $TEST_EVENT_NAME"
            print_info "Event ID: $TEST_EVENT_ID"
        else
            print_fail "No active events found!"
            exit 1
        fi
    else
        print_fail "Failed to fetch events"
        echo "$EVENTS_RESPONSE"
        exit 1
    fi
}

# Test 3: User Submits RSVP
test_submit_rsvp() {
    print_header "STEP 3: USER SUBMITS RSVP"

    print_test "Creating test RSVP submission"

    # Create test PDF
    echo "%PDF-1.4 Test Travel Document for Automated Testing" > /tmp/test_travel_proof.pdf

    print_info "Form Data:"
    print_info "  Name: QA Test User"
    print_info "  Email: qatest@ogon.com"
    print_info "  Phone: +91 9999999999"
    print_info "  Members: 4"
    print_info "  Event: $TEST_EVENT_NAME"

    RSVP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/rsvp" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -F "full_name=QA Test User" \
        -F "contact_number=+91 9999999999" \
        -F "email=qatest@ogon.com" \
        -F "event_id=$TEST_EVENT_ID" \
        -F "number_of_members=4" \
        -F "arrival_date=2025-01-20" \
        -F "arrival_time=14:30" \
        -F "departure_date=2025-01-22" \
        -F "notes=Automated test RSVP - Please approve for testing" \
        -F "travel_proofs=@/tmp/test_travel_proof.pdf")

    if echo "$RSVP_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        export TEST_RSVP_ID=$(echo "$RSVP_RESPONSE" | jq -r '.data.rsvp.id')
        export TEST_REF_NUMBER=$(echo "$RSVP_RESPONSE" | jq -r '.data.reference_number')
        export RSVP_STATUS=$(echo "$RSVP_RESPONSE" | jq -r '.data.status')

        print_success "RSVP submitted successfully"
        print_info "Reference Number: $TEST_REF_NUMBER"
        print_info "RSVP ID: $TEST_RSVP_ID"
        print_info "Initial Status: $RSVP_STATUS"
    else
        print_fail "RSVP submission failed"
        echo "$RSVP_RESPONSE" | jq '.'
        exit 1
    fi

    rm -f /tmp/test_travel_proof.pdf
}

# Test 4: Admin Login
test_admin_login() {
    print_header "STEP 4: ADMIN LOGIN"

    print_test "Logging in as admin"

    ADMIN_LOGIN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -d '{
            "email": "admin@ogon.com",
            "password": "admin123"
        }')

    if echo "$ADMIN_LOGIN" | jq -e '.token' > /dev/null 2>&1; then
        export ADMIN_TOKEN=$(echo "$ADMIN_LOGIN" | jq -r '.token')
        export ADMIN_NAME=$(echo "$ADMIN_LOGIN" | jq -r '.user.first_name')
        export ADMIN_ROLE=$(echo "$ADMIN_LOGIN" | jq -r '.user.role')

        print_success "Admin logged in successfully"
        print_info "Admin: $ADMIN_NAME"
        print_info "Role: $ADMIN_ROLE"
        print_info "Token: ${ADMIN_TOKEN:0:20}..."
    else
        print_fail "Admin login failed"
        echo "$ADMIN_LOGIN" | jq '.'
        exit 1
    fi
}

# Test 5: Admin Views All RSVPs
test_admin_get_all_rsvps() {
    print_header "STEP 5: ADMIN VIEWS ALL RSVPs"

    print_test "Fetching all RSVPs in admin panel"

    ALL_RSVPS=$(curl -s "$BASE_URL/api/admin/rsvp?page=1&limit=20" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ALL_RSVPS" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Admin successfully fetched RSVPs"

        TOTAL_COUNT=$(echo "$ALL_RSVPS" | jq '.pagination.totalCount')
        PENDING_COUNT=$(echo "$ALL_RSVPS" | jq '[.data[] | select(.status == "pending")] | length')

        print_info "Total RSVPs: $TOTAL_COUNT"
        print_info "Pending RSVPs: $PENDING_COUNT"

        # Check if our test RSVP is in the list
        FOUND_RSVP=$(echo "$ALL_RSVPS" | jq -r ".data[] | select(.id == \"$TEST_RSVP_ID\") | .reference_number")

        if [ "$FOUND_RSVP" == "$TEST_REF_NUMBER" ]; then
            print_success "Test RSVP found in admin list: $TEST_REF_NUMBER"
        else
            print_fail "Test RSVP NOT found in admin list!"
            echo "Expected: $TEST_REF_NUMBER (ID: $TEST_RSVP_ID)"
            echo "Admin list:"
            echo "$ALL_RSVPS" | jq '.data[] | {ref: .reference_number, id: .id, status: .status}'
        fi
    else
        print_fail "Failed to fetch RSVPs"
        echo "$ALL_RSVPS" | jq '.'
        exit 1
    fi
}

# Test 6: Admin Views Specific RSVP Details
test_admin_view_rsvp_detail() {
    print_header "STEP 6: ADMIN VIEWS RSVP DETAILS"

    print_test "Fetching RSVP details for: $TEST_REF_NUMBER"

    RSVP_DETAIL=$(curl -s "$BASE_URL/api/rsvp/$TEST_RSVP_ID" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$RSVP_DETAIL" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Admin successfully viewed RSVP details"

        FULL_NAME=$(echo "$RSVP_DETAIL" | jq -r '.data.full_name')
        EMAIL=$(echo "$RSVP_DETAIL" | jq -r '.data.email')
        MEMBERS=$(echo "$RSVP_DETAIL" | jq -r '.data.number_of_members')
        STATUS=$(echo "$RSVP_DETAIL" | jq -r '.data.status')

        print_info "Name: $FULL_NAME"
        print_info "Email: $EMAIL"
        print_info "Members: $MEMBERS"
        print_info "Status: $STATUS"
    else
        print_fail "Failed to fetch RSVP details"
        echo "$RSVP_DETAIL" | jq '.'
        exit 1
    fi
}

# Test 7: Admin Gets Statistics
test_admin_statistics() {
    print_header "STEP 7: ADMIN VIEWS STATISTICS"

    print_test "Fetching RSVP statistics"

    STATS=$(curl -s "$BASE_URL/api/admin/rsvp/statistics" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$STATS" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched statistics"

        echo ""
        echo -e "${CYAN}Statistics by Event:${NC}"
        echo "$STATS" | jq -r '.data[] | "  \(.event_name): Total=\(.total_rsvps), Pending=\(.pending_count), Approved=\(.approved_count), Rejected=\(.rejected_count)"'
        echo ""
    else
        print_fail "Failed to fetch statistics"
        echo "$STATS" | jq '.'
    fi
}

# Test 8: Admin Approves RSVP
test_admin_approve_rsvp() {
    print_header "STEP 8: ADMIN APPROVES RSVP"

    print_test "Approving RSVP: $TEST_REF_NUMBER"

    APPROVE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/admin/rsvp/$TEST_RSVP_ID/approve" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "admin_note": "Approved by automated testing system. Welcome to the event!"
        }')

    if echo "$APPROVE_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "RSVP approved successfully"
        print_info "Admin note added: 'Approved by automated testing system'"
    else
        print_fail "Failed to approve RSVP"
        echo "$APPROVE_RESPONSE" | jq '.'
        exit 1
    fi
}

# Test 9: Verify Status Changed to Approved
test_verify_approval() {
    print_header "STEP 9: VERIFY STATUS CHANGED"

    print_test "Verifying RSVP status changed to 'approved'"

    # Small delay to ensure database updated
    sleep 1

    VERIFY=$(curl -s "$BASE_URL/api/rsvp/$TEST_RSVP_ID" \
        -H "Authorization: Bearer $USER_TOKEN")

    if echo "$VERIFY" | jq -e '.data.status == "approved"' > /dev/null 2>&1; then
        print_success "Status successfully changed to APPROVED"

        ADMIN_NOTE=$(echo "$VERIFY" | jq -r '.data.admin_note')
        REVIEWED_AT=$(echo "$VERIFY" | jq -r '.data.reviewed_at')

        print_info "Admin Note: $ADMIN_NOTE"
        print_info "Reviewed At: $REVIEWED_AT"
    else
        CURRENT_STATUS=$(echo "$VERIFY" | jq -r '.data.status')
        print_fail "Status is NOT approved. Current status: $CURRENT_STATUS"
        echo "$VERIFY" | jq '.data | {status, admin_note, reviewed_at}'
    fi
}

# Test 10: User Sees Approved RSVP
test_user_sees_approval() {
    print_header "STEP 10: USER SEES APPROVED STATUS"

    print_test "User checking their RSVPs"

    USER_RSVPS=$(curl -s "$BASE_URL/api/rsvp/my-rsvps" \
        -H "Authorization: Bearer $USER_TOKEN")

    if echo "$USER_RSVPS" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "User successfully fetched their RSVPs"

        # Find our test RSVP
        TEST_RSVP_STATUS=$(echo "$USER_RSVPS" | jq -r ".data[] | select(.id == \"$TEST_RSVP_ID\") | .status")

        if [ "$TEST_RSVP_STATUS" == "approved" ]; then
            print_success "User sees APPROVED status for their RSVP"
        else
            print_fail "User does NOT see approved status. Status: $TEST_RSVP_STATUS"
        fi
    else
        print_fail "Failed to fetch user's RSVPs"
        echo "$USER_RSVPS" | jq '.'
    fi
}

# Test 11: Admin Views Audit Log
test_admin_audit_log() {
    print_header "STEP 11: ADMIN VIEWS AUDIT LOG"

    print_test "Fetching audit log for RSVP: $TEST_REF_NUMBER"

    AUDIT=$(curl -s "$BASE_URL/api/admin/rsvp/$TEST_RSVP_ID/audit-log" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$AUDIT" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully fetched audit log"

        AUDIT_COUNT=$(echo "$AUDIT" | jq '.data | length')
        print_info "Audit log has $AUDIT_COUNT entries"

        echo ""
        echo -e "${CYAN}Audit Trail:${NC}"
        echo "$AUDIT" | jq -r '.data[] | "  [\(.action)] \(.old_status // "none") → \(.new_status) by \(.performed_by_full_name // "System") at \(.created_at)"'
        echo ""

        # Verify we have both 'submitted' and 'approved' actions
        HAS_SUBMITTED=$(echo "$AUDIT" | jq '[.data[] | select(.action == "submitted")] | length')
        HAS_APPROVED=$(echo "$AUDIT" | jq '[.data[] | select(.action == "approved")] | length')

        if [ "$HAS_SUBMITTED" -gt 0 ] && [ "$HAS_APPROVED" -gt 0 ]; then
            print_success "Audit log contains both 'submitted' and 'approved' actions"
        else
            print_fail "Audit log incomplete. Submitted: $HAS_SUBMITTED, Approved: $HAS_APPROVED"
        fi
    else
        print_fail "Failed to fetch audit log"
        echo "$AUDIT" | jq '.'
    fi
}

# Test 12: Admin Filters by Status
test_admin_filter_status() {
    print_header "STEP 12: ADMIN FILTERS BY STATUS"

    print_test "Filtering RSVPs by status: approved"

    FILTERED=$(curl -s "$BASE_URL/api/admin/rsvp?status=approved&page=1&limit=20" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$FILTERED" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Successfully filtered by status"

        APPROVED_COUNT=$(echo "$FILTERED" | jq '.data | length')
        print_info "Found $APPROVED_COUNT approved RSVP(s)"

        # Check if all returned RSVPs have status 'approved'
        NON_APPROVED=$(echo "$FILTERED" | jq '[.data[] | select(.status != "approved")] | length')

        if [ "$NON_APPROVED" -eq 0 ]; then
            print_success "All filtered RSVPs have 'approved' status"
        else
            print_fail "Filter returned $NON_APPROVED RSVPs that are NOT approved"
        fi
    else
        print_fail "Failed to filter RSVPs"
        echo "$FILTERED" | jq '.'
    fi
}

# Test 13: Admin Searches by Name
test_admin_search() {
    print_header "STEP 13: ADMIN SEARCHES BY NAME"

    print_test "Searching for: 'QA Test'"

    SEARCH_RESULT=$(curl -s "$BASE_URL/api/admin/rsvp?search=QA%20Test&page=1&limit=20" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$SEARCH_RESULT" | jq -e '.success == true' > /dev/null 2>&1; then
        print_success "Search executed successfully"

        RESULT_COUNT=$(echo "$SEARCH_RESULT" | jq '.data | length')
        print_info "Found $RESULT_COUNT result(s)"

        # Check if our test RSVP is in results
        FOUND=$(echo "$SEARCH_RESULT" | jq -r ".data[] | select(.id == \"$TEST_RSVP_ID\") | .full_name")

        if [ ! -z "$FOUND" ]; then
            print_success "Found test RSVP in search results: $FOUND"
        else
            print_fail "Test RSVP NOT found in search results"
        fi
    else
        print_fail "Search failed"
        echo "$SEARCH_RESULT" | jq '.'
    fi
}

# Test 14: Test Rejection Workflow
test_rejection_workflow() {
    print_header "STEP 14: TEST REJECTION WORKFLOW"

    print_test "Creating another RSVP for rejection test"

    echo "%PDF-1.4 Test Doc" > /tmp/test_doc2.pdf

    RSVP2=$(curl -s -X POST "$BASE_URL/api/rsvp" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -F "full_name=Rejection Test User" \
        -F "contact_number=+91 8888888888" \
        -F "email=reject@test.com" \
        -F "event_id=$TEST_EVENT_ID" \
        -F "number_of_members=2" \
        -F "arrival_date=2025-01-21" \
        -F "arrival_time=16:00" \
        -F "departure_date=2025-01-23" \
        -F "notes=Test rejection workflow" \
        -F "travel_proofs=@/tmp/test_doc2.pdf")

    if echo "$RSVP2" | jq -e '.success == true' > /dev/null 2>&1; then
        RSVP2_ID=$(echo "$RSVP2" | jq -r '.data.rsvp.id')
        RSVP2_REF=$(echo "$RSVP2" | jq -r '.data.reference_number')

        print_success "Created RSVP for rejection: $RSVP2_REF"

        # Reject it without admin note (should fail)
        print_test "Attempting rejection WITHOUT reason (should fail)"

        REJECT_NO_NOTE=$(curl -s -X POST "$BASE_URL/api/admin/rsvp/$RSVP2_ID/reject" \
            -H "Authorization: Bearer $ADMIN_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{}')

        if echo "$REJECT_NO_NOTE" | jq -e '.success == false' > /dev/null 2>&1; then
            print_success "Correctly rejected rejection without reason"
        else
            print_fail "Should have required rejection reason!"
        fi

        # Reject with proper reason
        print_test "Rejecting RSVP with proper reason"

        REJECT=$(curl -s -X POST "$BASE_URL/api/admin/rsvp/$RSVP2_ID/reject" \
            -H "Authorization: Bearer $ADMIN_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
                "admin_note": "Unfortunately, we cannot accommodate this request due to capacity limits."
            }')

        if echo "$REJECT" | jq -e '.success == true' > /dev/null 2>&1; then
            print_success "RSVP rejected successfully with reason"

            # Verify status
            sleep 1
            VERIFY_REJECT=$(curl -s "$BASE_URL/api/rsvp/$RSVP2_ID" \
                -H "Authorization: Bearer $USER_TOKEN")

            REJECT_STATUS=$(echo "$VERIFY_REJECT" | jq -r '.data.status')
            if [ "$REJECT_STATUS" == "rejected" ]; then
                print_success "Status changed to REJECTED"
            else
                print_fail "Status is NOT rejected: $REJECT_STATUS"
            fi
        else
            print_fail "Failed to reject RSVP"
        fi
    fi

    rm -f /tmp/test_doc2.pdf
}

# Test 15: CSV Export
test_csv_export() {
    print_header "STEP 15: TEST CSV EXPORT"

    print_test "Exporting all RSVPs to CSV"

    curl -s "$BASE_URL/api/admin/rsvp/export" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -o /tmp/rsvp_export_test.csv

    if [ -f /tmp/rsvp_export_test.csv ] && [ -s /tmp/rsvp_export_test.csv ]; then
        LINE_COUNT=$(wc -l < /tmp/rsvp_export_test.csv)
        print_success "CSV exported successfully"
        print_info "CSV has $LINE_COUNT lines (including header)"

        # Check if headers exist
        FIRST_LINE=$(head -n 1 /tmp/rsvp_export_test.csv)
        if echo "$FIRST_LINE" | grep -q "reference_number"; then
            print_success "CSV has proper headers"
        else
            print_fail "CSV headers incorrect"
        fi

        # Check if our test RSVP is in CSV
        if grep -q "$TEST_REF_NUMBER" /tmp/rsvp_export_test.csv; then
            print_success "Test RSVP found in CSV export"
        else
            print_fail "Test RSVP NOT in CSV export"
        fi
    else
        print_fail "CSV export failed or empty"
    fi
}

# Main execution
main() {
    clear
    print_header "ADMIN PANEL END-TO-END RSVP WORKFLOW TEST"

    echo -e "${CYAN}This test will verify the complete RSVP workflow:${NC}"
    echo "  1. User submits RSVP"
    echo "  2. Admin receives notification"
    echo "  3. Admin views RSVP in admin panel"
    echo "  4. Admin approves RSVP"
    echo "  5. User sees approved status"
    echo "  6. Audit log tracks everything"
    echo ""
    echo -e "${YELLOW}Prerequisites:${NC}"
    echo "  ✓ Backend running on port 3001"
    echo "  ✓ Database with events table populated"
    echo "  ✓ User account: admin@ogon.com"
    echo ""
    read -p "Press Enter to start tests or Ctrl+C to cancel..."

    # Run tests
    test_user_login
    test_get_events
    test_submit_rsvp
    test_admin_login
    test_admin_get_all_rsvps
    test_admin_view_rsvp_detail
    test_admin_statistics
    test_admin_approve_rsvp
    test_verify_approval
    test_user_sees_approval
    test_admin_audit_log
    test_admin_filter_status
    test_admin_search
    test_rejection_workflow
    test_csv_export

    # Summary
    print_summary
}

main
