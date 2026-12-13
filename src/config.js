// Username diubah menjadi email internal agar bisa masuk dengan username + password.
// Contoh: username "budi" -> budi@kas.local. Pengguna tidak pernah mengetik domain ini.
export const AUTH_DOMAIN = 'kas.local'

// Lama sesi login (jam). Setelah ini pengguna wajib login ulang.
export const SESSION_HOURS = 24
