# Summary

- **เพิ่ม:**
- **เหตุผล:**
- **ผู้ใช้ที่ได้รับผล:**

Closes #42

## Acceptance Criteria

- [ ] Default severity
- [ ] Invalid severity handling
- [ ] Severity ordering
- [ ] Opened-time tie-break
- [ ] Existing behavior regression

## Test Evidence

```text
npm test
npm run lint
```

- **รันเมื่อ:**
- **Test:** ___ passed / ___ failed
- **Lint:**

ห้ามเขียน “ผ่าน” หากไม่ได้รัน

## Files Changed

- 

## Risks / Not Included

- UI, database migration, permissions, SLA notification

## Rollback

Revert commit นี้และคืนการเรียง Queue ตาม `openedAt`

## Review Focus

- Validation boundary
- Stable ordering
- Backward compatibility

## Human Boundary

- Draft only
- Do not merge or deploy
