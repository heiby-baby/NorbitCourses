using System;

namespace NorbitCoursesApi.Entities
{
    public class TestsResult
    {
        public int Id { get; set; }
        public int Score { get; set; }
        public DateTime FinishedDate { get; set; }
        public int TestId { get; set; }
        public int UserId { get; set; }
    }
} 