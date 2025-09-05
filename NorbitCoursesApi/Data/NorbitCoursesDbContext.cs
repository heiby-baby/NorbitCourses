using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Data
{
    public class NorbitCoursesDbContext : DbContext
    {
        public NorbitCoursesDbContext(DbContextOptions<NorbitCoursesDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Teacher> Teachers { get; set; } = null!;
        public DbSet<Course> Courses { get; set; } = null!;
        public DbSet<Review> Reviews { get; set; } = null!;
        public DbSet<CourseCategoryEntity> CourseCategories { get; set; } = null!;
        public DbSet<CourseCategory> CourseCategory { get; set; } = null!;
        public DbSet<Order> Orders { get; set; } = null!;
        public DbSet<OrdersItem> OrdersItems { get; set; } = null!;
        public DbSet<Lesson> Lessons { get; set; } = null!;
        public DbSet<Test> Tests { get; set; } = null!;
        public DbSet<TestsResult> TestsResults { get; set; } = null!;
        public DbSet<LearningProgress> LearningProgresses { get; set; } = null!;
        public DbSet<TestsQuestion> TestsQuestions { get; set; }
        public DbSet<TestsAnswer> TestsAnswers { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Преобразование имён таблиц и столбцов в нижний регистр
            foreach (var entity in modelBuilder.Model.GetEntityTypes())
            {
                entity.SetTableName(entity.GetTableName().ToLower());
                foreach (var property in entity.GetProperties())
                {
                    property.SetColumnName(property.Name.ToLower());
                }
                foreach (var key in entity.GetKeys())
                {
                    key.SetName(key.GetName().ToLower());
                }
                foreach (var fk in entity.GetForeignKeys())
                {
                    fk.SetConstraintName(fk.GetConstraintName().ToLower());
                }
                foreach (var index in entity.GetIndexes())
                {
                    index.SetDatabaseName(index.GetDatabaseName().ToLower());
                }
            }
        }
    }
} 