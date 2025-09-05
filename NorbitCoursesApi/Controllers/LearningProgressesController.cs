using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LearningProgressesController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public LearningProgressesController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<LearningProgress>>> GetLearningProgresses()
        {
            return await _context.LearningProgresses.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<LearningProgress>> GetLearningProgress(int id)
        {
            var lp = await _context.LearningProgresses.FirstOrDefaultAsync(l => l.Id == id);
            if (lp == null) return NotFound();
            return lp;
        }

        [HttpPost]
        public async Task<ActionResult<LearningProgress>> CreateLearningProgress(LearningProgress lp)
        {
            _context.LearningProgresses.Add(lp);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetLearningProgress), new { id = lp.Id }, lp);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateLearningProgress(int id, LearningProgress lp)
        {
            if (id != lp.Id) return BadRequest();
            _context.Entry(lp).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.LearningProgresses.Any(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLearningProgress(int id)
        {
            var lp = await _context.LearningProgresses.FindAsync(id);
            if (lp == null) return NotFound();
            _context.LearningProgresses.Remove(lp);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 