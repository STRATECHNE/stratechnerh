/* Stratéchne RH · estrutura do banco. Criada pela página /instalar no primeiro acesso.
   Só cria o que ainda não existe: rodar de novo não apaga nem altera dados. */
export const SCHEMA=[
`CREATE TABLE IF NOT EXISTS organizations (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS farms (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id),
 name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS app_users (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id),
 display_name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, username TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS user_farm_access (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id),
 user_id TEXT NOT NULL REFERENCES app_users(id), farm_id TEXT NOT NULL REFERENCES farms(id),
 access_level TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, UNIQUE(user_id,farm_id)
)`,
`CREATE TABLE IF NOT EXISTS access_permissions (
 id TEXT PRIMARY KEY, permission_code TEXT NOT NULL UNIQUE,
 module_name TEXT NOT NULL, action_name TEXT NOT NULL
)`,
`CREATE TABLE IF NOT EXISTS user_permissions (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id),
 user_id TEXT NOT NULL REFERENCES app_users(id), permission_id TEXT NOT NULL REFERENCES access_permissions(id),
 allowed INTEGER NOT NULL DEFAULT 0, UNIQUE(user_id,permission_id)
)`,
`CREATE TABLE IF NOT EXISTS auth_sessions (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES app_users(id),
 organization_id TEXT NOT NULL REFERENCES organizations(id), farm_id TEXT NOT NULL REFERENCES farms(id),
 session_token_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 expires_at TEXT NOT NULL, revoked_at TEXT
)`,
`CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id,revoked_at)`,
`CREATE TABLE IF NOT EXISTS auth_login_attempts (
 id TEXT PRIMARY KEY, username TEXT NOT NULL, success INTEGER NOT NULL DEFAULT 0,
 failure_reason TEXT, user_id TEXT, attempted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE INDEX IF NOT EXISTS idx_login_attempts ON auth_login_attempts(username,attempted_at)`,
`CREATE TABLE IF NOT EXISTS erp_records (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id),
 farm_id TEXT NOT NULL REFERENCES farms(id), record_type TEXT NOT NULL,
 payload_json TEXT NOT NULL, created_by TEXT NOT NULL REFERENCES app_users(id),
 updated_by TEXT NOT NULL REFERENCES app_users(id),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE INDEX IF NOT EXISTS idx_erp_records_scope ON erp_records(farm_id,record_type,updated_at)`,
`CREATE TABLE IF NOT EXISTS audit_logs (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL, farm_id TEXT, user_id TEXT,
 action_type TEXT NOT NULL, module_name TEXT, entity_type TEXT, entity_id TEXT, occurred_at TEXT NOT NULL
)`,
`CREATE INDEX IF NOT EXISTS idx_audit_scope ON audit_logs(farm_id,occurred_at)`,
`CREATE TABLE IF NOT EXISTS agv30_ponto_coletor(id TEXT PRIMARY KEY,organization_id TEXT NOT NULL,farm_id TEXT NOT NULL,relogio_id TEXT,relogio_nome TEXT,token_hash TEXT NOT NULL UNIQUE,created_by TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,last_seen_at TEXT,last_nsr INTEGER NOT NULL DEFAULT 0,last_ip TEXT,active INTEGER NOT NULL DEFAULT 1)`,
`CREATE TABLE IF NOT EXISTS agv30_ponto_afd(id TEXT PRIMARY KEY,organization_id TEXT NOT NULL,farm_id TEXT NOT NULL,coletor_id TEXT NOT NULL,relogio_nome TEXT,received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,lines INTEGER NOT NULL DEFAULT 0,nsr_from INTEGER,nsr_to INTEGER,content TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'Pendente',imported_at TEXT,imported_by TEXT,import_id TEXT,summary TEXT)`,
`CREATE INDEX IF NOT EXISTS idx_agv30_afd_scope ON agv30_ponto_afd(farm_id,status,received_at)`
];
