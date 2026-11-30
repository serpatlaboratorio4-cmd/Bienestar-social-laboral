# Especificación de Seguridad Firestore — SerPAT Bienestar Laboral

## 1. Invariantes de Datos
1. Todo registro de colaborador, sesión de Patty, producto, canje o métrica debe estar autenticado y con correo verificado (`request.auth != null && request.auth.token.email_verified == true`), con `ownerUid == request.auth.uid` en creación.
2. Los datos personales (`email`, `phone` en `registrations`, `pattySessions`, `rewardRedemptions` y `leadEmail` en `suggestions`) solo pueden ser leídos (`get` y `list`) por su propietario (`resource.data.ownerUid == request.auth.uid`) o por el administrador verificado (`serpatlaboratorio4@gmail.com` o existencia en `/admins/$(request.auth.uid)`).
3. El catálogo de recompensas (`rewardCatalog`) solo puede ser creado, modificado o eliminado por administradores; las lecturas verifican `resource.data.active == true || isAdmin()`.
4. Los canjes (`rewardRedemptions`) deben referenciar un `rewardId` existente en `rewardCatalog` mediante `exists()`, iniciar con `status == 'Solicitado'`, y bloquear cambios una vez alcanzan el estado terminal `'Entregado'` (salvo corrección administrativa).
5. Las radicaciones PQRSF (`suggestions`) deben iniciar siempre con `status == 'Recibida'`, preservar inmutables `ownerUid`, `radicado` y `createdAt`, y bloquear ediciones de propietario una vez alcanzan el estado terminal `'Resuelta'` (salvo gestión administrativa).
6. Todas las marcas temporales (`createdAt`, `updatedAt`) deben coincidir exactamente con `request.time`, y `ownerUid` / `createdAt` son inmutables tras la creación.
7. Todos los identificadores de documento cumplen `^[a-zA-Z0-9_-]+$` con longitud máxima de 128 caracteres, y todas las cadenas y listas tienen cotas estrictas de tamaño.

## 2. Payloads "Dirty Dozen" (Pruebas de Rechazo Obligatorio)
1. **Identity Spoofing en Registro**: Crear `/registrations/reg1` con `ownerUid: "otro_uid"`. -> `PERMISSION_DENIED`.
2. **Email Spoofing Admin**: Token con `email: "serpatlaboratorio4@gmail.com"` pero `email_verified: false` leyendo `/registrations`. -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Crear `/registrations/reg2` o `/suggestions/sug1` con campo extra `isAdmin: true`. -> `PERMISSION_DENIED`.
4. **PII Cross-Read**: Usuario B intentando `get` o `list` de `/registrations/reg_usuario_A` o `/suggestions/sug_usuario_A`. -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Crear `/pattySessions/` con ID de 500 caracteres o caracteres inválidos (`../admin`). -> `PERMISSION_DENIED`.
6. **Timestamp Tampering**: Crear `/activityLogs/log1` o `/suggestions/sug1` con `createdAt` distinto de `request.time`. -> `PERMISSION_DENIED`.
7. **Orphan Redemption**: Crear `/rewardRedemptions/red1` apuntando a `rewardId: "inexistente"`. -> `PERMISSION_DENIED`.
8. **State Shortcutting**: Crear `/rewardRedemptions/red2` con `status: "Entregado"` o `/suggestions/sug2` con `status: "Resuelta"` siendo usuario estándar. -> `PERMISSION_DENIED`.
9. **Terminal State Bypass**: Usuario estándar intentando actualizar un canje en `status: "Entregado"` o una PQRSF en `status: "Resuelta"`. -> `PERMISSION_DENIED`.
10. **Unbounded Array Attack**: Crear `/pattySessions/s1` con `recommendations` de 25 elementos. -> `PERMISSION_DENIED`.
11. **Value Poisoning en Métricas**: Crear `/performanceMetrics/m1` con `diagnosticPrecision: 999` o tipo string. -> `PERMISSION_DENIED`.
12. **Privilege Escalation en Admins**: Usuario estándar intentando crear `/admins/$(uid)`. -> `PERMISSION_DENIED`.

