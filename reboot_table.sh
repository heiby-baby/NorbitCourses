sudo rm -rf NorbitCoursesApi/Migrations/*
echo "rm migrations"
export PATH="$PATH:~/.dotnet/tools"
echo "export path"
sudo -u postgres psql -d postgres -c "SELECT 'DROP TABLE IF EXISTS \"' || tablename || '\" CASCADE;' FROM pg_tables WHERE schemaname = 'public'" | grep DROP | sudo -u postgres psql -d postgres
echo "drop tables"
dotnet ef migrations add init --project NorbitCoursesApi/NorbitCoursesApi.csproj
echo "add migrations"
dotnet ef database update --project NorbitCoursesApi/NorbitCoursesApi.csproj
echo "update database"
sudo -u postgres psql -f "./sql/seed copy.sql"
echo "seed database"