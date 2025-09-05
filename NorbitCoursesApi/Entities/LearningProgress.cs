using System;

namespace NorbitCoursesApi.Entities
{
/*
0 - STARTED
1 - FINISHED
*/

    public class LearningProgress
    {
        public int Id { get; set; }
        public int LearningStatus { get; set; }
        public DateTime LastUpdateDate { get; set; }
        public int UserId { get; set; }
        public int LessonId { get; set; }
    }
} 