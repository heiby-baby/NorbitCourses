using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestsResultsController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public TestsResultsController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TestsResult>>> GetTestsResults()
        {
            return await _context.TestsResults.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TestsResult>> GetTestsResult(int id)
        {
            var tr = await _context.TestsResults.FirstOrDefaultAsync(t => t.Id == id);
            if (tr == null) return NotFound();
            return tr;
        }

        [HttpPost]
        public async Task<ActionResult<TestsResult>> CreateTestsResult(TestsResult result)
        {
            _context.TestsResults.Add(result);
            await _context.SaveChangesAsync();

            // Получаем тест и его максимальный балл
            var test = await _context.Tests.FirstOrDefaultAsync(t => t.Id == result.TestId);
            if (test != null && test.MaxScore > 0)
            {
                double percent = (double)result.Score / test.MaxScore;
                if (percent >= 0.5)
                {
                    // Находим LearningProgress для этого пользователя и урока
                    var lp = await _context.LearningProgresses.FirstOrDefaultAsync(l => l.UserId == result.UserId && l.LessonId == test.LessonId);
                    if (lp != null && lp.LearningStatus != 1)
                    {
                        lp.LearningStatus = 1; // FINISHED
                        lp.LastUpdateDate = DateTime.UtcNow;
                        await _context.SaveChangesAsync();
                    }
                }
            }

            return CreatedAtAction(nameof(GetTestsResult), new { id = result.Id }, result);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTestsResult(int id, TestsResult result)
        {
            if (id != result.Id) return BadRequest();
            _context.Entry(result).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.TestsResults.Any(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTestsResult(int id)
        {
            var result = await _context.TestsResults.FindAsync(id);
            if (result == null) return NotFound();
            _context.TestsResults.Remove(result);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 