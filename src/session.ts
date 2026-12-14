/**
 * Placeholder session snapshot. When S2-IAM lands, replace this module with the
 * auth store: CURRENT_PERMISSIONS must come from the token claims and the user
 * identity from GET /api/me/profile.
 */
export const CURRENT_USER = {
  id: 'u-demo-001',
  displayName: '林可',
  jobTitle: '产业资源经理',
  phoneMasked: '138****2046',
  emailMasked: 'l****@member-space.example',
};

export const CURRENT_PERMISSIONS: readonly string[] = [
  'settings:read',
  'settings:profile:write',
  'settings:security:read',
  'settings:security:write',
  'settings:notifications:write',
];
