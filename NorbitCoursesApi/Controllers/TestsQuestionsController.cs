using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestsQuestionsController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public TestsQuestionsController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TestsQuestion>>> GetQuestions()
        {
            return await _context.Set<TestsQuestion>().ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TestsQuestion>> GetQuestion(int id)
        {
            var question = await _context.Set<TestsQuestion>().FirstOrDefaultAsync(q => q.Id == id);
            if (question == null) return NotFound();
            return question;
        }

        [HttpPost]
        public async Task<ActionResult<TestsQuestion>> CreateQuestion(TestsQuestion question)
        {
            _context.Set<TestsQuestion>().Add(question);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetQuestion), new { id = question.Id }, question);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuestion(int id, TestsQuestion question)
        {
            if (id != question.Id) return BadRequest();
            _context.Entry(question).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!await _context.Set<TestsQuestion>().AnyAsync(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteQuestion(int id)
        {
            var question = await _context.Set<TestsQuestion>().FindAsync(id);
            if (question == null) return NotFound();
            _context.Set<TestsQuestion>().Remove(question);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 