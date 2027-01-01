# PostgreSQL backups

From the repository root on the Docker host run `powershell.exe -NoProfile -File .\backend\backup.ps1 -VerifyRestore`. For the isolated history demo append `-WithHistory`. The command exports the running project's database, lists the archive contents, copies it to the current user's home directory and checks that PostgreSQL can load the archive in a disposable database. Allow enough disk space for another database. The script removes its temporary database. Keep private archives outside Git on encrypted storage with restricted access.

For daily backups, use Windows Task Scheduler with the same command, absolute script path and a Docker-authorized operator account. Monitor failures, rotate archives according to site policy and periodically test recovery with a copy of the retained file. Scheduling is operator-managed.

## Recover to a new database

Use an isolated PostgreSQL 17 instance and only trusted dumps. Set the PostgreSQL connection environment to the recovery instance and verify the destination before proceeding. Choose a new unused database name. Run each step only if the previous step succeeded.

```powershell
createdb retailflow_recovered
pg_restore --exit-on-error --no-owner --dbname=retailflow_recovered "C:\path\to\retailflow-archive.dump"
psql -d retailflow_recovered -c "SELECT count(*),sum(total) FROM sales"
```

Reconcile sales, accounts, stock and migration history with the backup date. Before switching, stop writes, preserve the current database, point Spring at the recovered database with appropriate credentials and use a fresh Redis instance for sessions. Validate sign-in and reports before reopening. Roll back by switching to the preserved database before accepting new writes. The archive excludes environment secrets, Redis sessions and mail.
