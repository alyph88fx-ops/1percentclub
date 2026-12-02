// 1 Percent Club: connection to the members database (Supabase).
// Both values are public by design: they sit in the browser, and the database's
// row-level security rules decide what each signed-in member may read or change.
// Never put the service_role / secret key here.
window.ONEPC = {
  supabaseUrl: 'https://sjfppbqnyccpzgvnmowd.supabase.co',
  supabaseKey: 'sb_publishable_4hob2j9NoGOcrkJUgr4uyQ_QQsGx9wN',
  // Partner broker. New members must open an account through this link and enter their broker
  // account number before their desk unlocks. Leave url empty to switch the step off.
  broker: { name: 'Versus Trade', url: 'https://one.versustrade.link/links/go/71657?pid=106707' }
};
