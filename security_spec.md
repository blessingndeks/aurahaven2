# AuraHaven Security Specification

## Data Invariants
1. A user profile ID must match the request.auth.uid.
2. A property can only be created, updated, or deleted by a user with a 'landlord' role.
3. A property's landlord_id must match the creator's UID.
4. Prices and counts (bedrooms, bathrooms) must be positive numbers.

## The Dirty Dozen Payloads

1. **Spoof Profile Creation**: Try to create a user profile for a different UID.
2. **Unauthorized Property Creation**: Tenant trying to list a property.
3. **Identity Spoofing in Property**: Landlord creating a property with someone else's landlord_id.
4. **Price Poisoning**: Setting a negative price.
5. **Unauthorized Property Update**: Landlord trying to edit someone else's property.
6. **Property Deletion Breach**: Tenant trying to delete a property.
7. **Profile Email Poisoning**: User trying to change their email in the profile to one they don't own (though auth handles email, the profile shouldn't be out of sync).
8. **Malicious ID Injection**: Creating a property with a 2KB string as ID.
9. **State Shortcutting**: Updating a property status directly without permission.
10. **Ghost Field Update**: Adding `isVerified: true` to a property listing when only the platform should set that.
11. **Massive Array Injection**: Trying to inject 1000 images into a listing.
12. **Unauthenticated Read of Private Data**: Trying to read user profiles without being logged in (if PII is present).

## The Test Runner
(Tests would be implemented in `firestore.rules.test.ts` using the emulator, but for now I will focus on the rules logic).
