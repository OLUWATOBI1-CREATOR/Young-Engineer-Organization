# Security Specification for Young Engineers Organization (YEO)

## Data Invariants
1. **Relational Integrity**: Project messages must belong to an existing project request.
2. **Identity Integrity**: Any document with a `userId`, `authorId`, or `senderId` field must match the `request.auth.uid`.
3. **Role-Based Access**: Internal staff files and internal chats are strictly restricted to Staff and Admins.
4. **Immutability**: Once an application is approved, its `userId` and `courseId` must remain immutable.
5. **Validation**: All strings must have size limits to prevent resource exhaustion.
6. **Public Verification**: Certificates must be publicly readable by ID but immutable once issued.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: Attempt to create a user profile with another user's UID.
2. **Privilege Escalation**: Attempt to set `role: 'admin'` upon user registration.
3. **Unauthorized Application Approval**: A student trying to update their own application status to 'approved'.
4. **Internal Data Leak**: A student attempting to read the `staff_files` collection.
5. **Message Impersonation**: Sending a message in `staff_admin_chats` with a different `senderId`.
6. **Portfolio Tampering**: A non-admin trying to delete or add a project to the `portfolio`.
7. **Resource Poisoning**: Attempting to upload a 1MB string as a `title` in `project_requests`.
8. **Orphaned Writes**: Creating a `comment` for a `community_post` that doesn't exist.
9. **Invisible Field Injection**: Adding an `isAdmin: true` field to a `User` document that doesn't support it in schema.
10. **State Skipping**: Updating a `ProjectRequest` status from 'pending' directly to 'delivered' by a student.
11. **PII Scraping**: Attempting to list all documents in `users` collection as a student.
12. **Anonymous Spam**: Attempting to post to `community_posts` or `contracts` without being signed in (note: `contracts` allows guest create, but others shouldn't).

## Test Runner (Draft)
- `it('should deny non-staff from reading staff_files')`
- `it('should deny students from approving applications')`
- `it('should allow anyone to create a contract/inquiry')`
- `it('should allow users to read only their own notifications')`
- `it('should verify that project messages belong to valid projects')`
