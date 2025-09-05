namespace NorbitCoursesApi.Entities
{
    public class TestsAnswer
    {
        public int Id { get; set; }
        public int IdTestQuestion { get; set; }
        public string Answer { get; set; } = null!;
    }
} 