export function deleteAccountData(db,user) {
 db.exec('BEGIN IMMEDIATE');
 try {
  db.prepare('DELETE FROM journey_friends WHERE sender=? OR recipient=?').run(user.id,user.id);
  db.prepare('DELETE FROM journey_members WHERE user_id=?').run(user.id);
  for(const group of db.prepare('SELECT id FROM journey_groups WHERE created_by=?').all(user.id)) {
   const next=db.prepare('SELECT user_id FROM journey_members WHERE group_id=? ORDER BY user_id LIMIT 1').get(group.id);
   if(next)db.prepare('UPDATE journey_groups SET created_by=? WHERE id=?').run(next.user_id,group.id);
   else db.prepare('DELETE FROM journey_groups WHERE id=?').run(group.id);
  }
  db.prepare('DELETE FROM journey_journals WHERE user_id=?').run(user.id);
  db.prepare('DELETE FROM email_codes WHERE email=?').run(user.email);
  db.prepare('DELETE FROM users WHERE id=?').run(user.id);
  db.exec('COMMIT');
 }catch(error){db.exec('ROLLBACK');throw error;}
}
