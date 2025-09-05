sudo -u postgres psql -f sql/drop_datebase.sql

#sudo -u postgres psql -d postgres -c "SELECT 'DROP TABLE IF EXISTS \"' || tablename || '\" CASCADE;' FROM pg_tables WHERE schemaname = 'public'" | grep DROP | sudo -u postgres psql -d postgres