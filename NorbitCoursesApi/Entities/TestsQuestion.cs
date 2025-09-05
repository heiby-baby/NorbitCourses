namespace NorbitCoursesApi.Entities
{
    public class TestsQuestion
    {
        public int Id { get; set; }
        public string Question { get; set; } = null!;
        public int CorrectAnswer { get; set; }
        public int TestId { get; set; }
    }
} 