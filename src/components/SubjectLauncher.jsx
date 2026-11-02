import Icon from './Icon';
import { SUBJECTS } from '../lib/brand';


function StepLabel({ number, title, hint }) {
  return (
    <div className="step-label">
      <span className="step-number">{number}</span>
      <h2>
        {title} {hint ? <span className="hint">{hint}</span> : null}
      </h2>
    </div>
  );
}

function Availability({ count, enrolled, notEnrolled }) {
  if (notEnrolled) return <span className="tag tag-not-enrolled">Not enrolled</span>;
  if (count > 0 && enrolled) return <span className="tag tag-enrolled">Enrolled</span>;
  return count > 0 ? (
    <span className="tag tag-live">{count} questions</span>
  ) : (
    <span className="tag tag-build">Coming soon</span>
  );
}

/**
 * The way in: subject, then exam board, then level, the same as the AI Tutor. Everything Akbar Academy
 * teaches is shown, including the banks still being loaded, so the tool never
 * looks like a Physics-only tool. For a logged-in student, the subjects they
 * aren't enrolled in can't be picked, and only their own boards and levels are
 * listed. Their own subject, board and level are tagged "Enrolled", or "Coming
 * soon" when there are no questions yet; other subjects say "Not enrolled".
 */
export default function SubjectLauncher({ course, catalogue, loading, onChange, onOpen }) {
  const { subject, level, board } = course;

  const courseCount =
    subject && level && board ? catalogue.courseCount(subject, level, board) : 0;
  const pickedSubject = SUBJECTS.find((s) => s.id === subject);
  // A logged-in student can only pick, and only sees the boards and levels of,
  // what they're enrolled in.
  const notEnrolled = (...args) => catalogue.hasStudent && !catalogue.enrolled(...args);

  return (
    <section className="launcher">
      <div className="launcher-head">
        <span className="eyebrow">
          <Icon name="sparkle" size={14} /> Akbar Academy Quiz Wizard
        </span>
        <h1>
          Real past paper questions, <span>a worksheet in a minute</span>
        </h1>
        <p>
          Pick a course, filter by topic, difficulty or marks, then generate a worksheet and mark
          scheme ready to set or to sit. Every question comes from a real Cambridge, Edexcel or AQA
          paper.
        </p>
      </div>

      <div className="step">
        <StepLabel number="1" title="Choose a subject" />
        <div className="subject-grid">
          {SUBJECTS.map((item) => {
            const count = catalogue.subjectCount(item.id);
            const locked = (!loading && count === 0) || notEnrolled(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={[
                  'subject-card',
                  subject === item.id ? 'is-active' : '',
                  locked ? 'is-locked' : '',
                  notEnrolled(item.id) ? 'is-not-enrolled' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ '--accent': item.accent }}
                disabled={locked}
                aria-pressed={subject === item.id}
                onClick={() => onChange('subject', item.id)}
              >
                <span className="subject-mascot">
                  <img src={item.icon} alt="" width="600" height="600" />
                </span>
                <span className="subject-name">{item.name}</span>
                <Availability
                  count={count}
                  enrolled={catalogue.enrolled(item.id)}
                  notEnrolled={notEnrolled(item.id)}
                />
              </button>
            );
          })}
        </div>
      </div>

      {subject ? (
        <div className="step">
          <StepLabel number="2" title="Choose an exam board" />
          <div className="chip-row">
            {/* The boards the catalog API lists, with its own names. */}
            {catalogue.boards.filter((item) => !notEnrolled(subject, item)).map((item) => {
              // A board is open if any level of this subject has questions for it.
              const locked = catalogue.levels.every(
                (l) => catalogue.courseCount(subject, l, item) === 0,
              );
              return (
                <button
                  key={item}
                  type="button"
                  className={[
                    'chip',
                    board === item ? 'is-active' : '',
                    locked ? 'is-locked' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={locked}
                  aria-pressed={board === item}
                  onClick={() => onChange('board', item)}
                >
                  {item}
                  {!locked && catalogue.enrolled(subject, item) ? (
                    <span className="chip-enrolled">Enrolled</span>
                  ) : null}
                  {locked ? <span className="chip-note">Coming soon</span> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {subject && board ? (
        <div className="step">
          <StepLabel number="3" title="Choose a level" />
          <div className="chip-row">
            {/* The levels the catalog API lists, with its own names. */}
            {catalogue.levels.filter((item) => !notEnrolled(subject, board, item)).map((item) => {
              const locked = catalogue.courseCount(subject, item, board) === 0;
              return (
                <button
                  key={item}
                  type="button"
                  className={[
                    'chip',
                    level === item ? 'is-active' : '',
                    locked ? 'is-locked' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={locked}
                  aria-pressed={level === item}
                  onClick={() => onChange('level', item)}
                >
                  {item}
                  {!locked && catalogue.enrolled(subject, board, item) ? (
                    <span className="chip-enrolled">Enrolled</span>
                  ) : null}
                  {locked ? <span className="chip-note">Coming soon</span> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Once the whole course is picked: a card for it, like the AI Tutor's
          book card, with the button on the right. */}
      {courseCount > 0 ? (
        <div className="launcher-go" style={{ '--accent': pickedSubject?.accent }}>
          <span className="go-mascot">
            <img src={pickedSubject?.icon} alt="" />
          </span>
          <span className="go-text">
            <span className="go-title">
              {board} {level} {pickedSubject?.name}
            </span>
          </span>
          <button type="button" className="go-btn" onClick={onOpen}>
            Open the question bank
          </button>
        </div>
      ) : null}
    </section>
  );
}
