using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestsAnswersController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public TestsAnswersController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TestsAnswer>>> GetAnswers()
        {
            return await _context.Set<TestsAnswer>().ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TestsAnswer>> GetAnswer(int id)
        {
            var answer = await _context.Set<TestsAnswer>().FirstOrDefaultAsync(a => a.Id == id);
            if (answer == null) return NotFound();
            return answer;
        }

        [HttpPost]
        public async Task<ActionResult<TestsAnswer>> CreateAnswer(TestsAnswer answer)
        {
            _context.Set<TestsAnswer>().Add(answer);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetAnswer), new { id = answer.Id }, answer);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAnswer(int id, TestsAnswer answer)
        {
            if (id != answer.Id) return BadRequest();
            _context.Entry(answer).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!await _context.Set<TestsAnswer>().AnyAsync(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAnswer(int id)
        {
            var answer = await _context.Set<TestsAnswer>().FindAsync(id);
            if (answer == null) return NotFound();
            _context.Set<TestsAnswer>().Remove(answer);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 