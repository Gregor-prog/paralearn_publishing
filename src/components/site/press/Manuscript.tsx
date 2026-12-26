import type { ReactNode } from "react";

/*
 * One page of a sample novel, twice: as the author typed it, with the editor's marks,
 * and as the same page looks typeset. The words are ours, not a client's.
 * Everything is sized in em, where 1em is a hundredth of the page's width.
 */

const Pen = ({ d, box }: { d: string; box: string }) => (
  <svg viewBox={box} preserveAspectRatio="none" fill="none">
    <path d={d} pathLength={1} />
  </svg>
);

/** A word struck out, with its replacement written above. */
const Cut = ({ children, to }: { children: ReactNode; to?: string }) => (
  <span className="ms__mark" data-mark>
    {children}
    <Pen box="0 0 100 20" d="M-2 13C18 7 30 14 48 9S82 12 103 5" />
    {to && <span className="ms__hand">{to}</span>}
  </span>
);

/** A caret and the missing word. */
const Add = ({ children }: { children: ReactNode }) => (
  <span className="ms__mark ms__mark--add" data-mark>
    <Pen box="0 0 20 20" d="M1 19L10 3L19 19" />
    <span className="ms__hand">{children}</span>
  </span>
);

export const Typescript = () => (
  <div className="ms ms--typed">
    <p className="ms__title">The Morning Bus</p>
    <p className="ms__by">a novel by<br />Your Name</p>
    <p className="ms__chapter">Chapter One</p>
    <div data-stop="edit">
      <p>
        The rain came early to Diobu that Tuesday, and the bus was al<Cut>l</Cut>ready full. Ada stood at the door
        with one foot on the step and one foot in <Add>the</Add>road. She was <Cut to="past tired.">really tired.</Cut>{" "}
        <span className="ms__mark ms__mark--para" data-mark>
          <Pen box="0 0 20 40" d="M15 2V38M15 2H9C-1 2 -1 19 9 19H10M10 2V38" />
        </span>
        “Enter or come down,” the conductor said, and the whole bus turned to look at her.
      </p>
    </div>
    <p>
      She entered. Somebody’s bag of garri moved over by the width of one hand, and that was her seat. Behind her the
      road went on filling with water, and behind the water was the house, and in the house was the letter she had not
      opened.
    </p>
    <p>“Morning,” said the woman with the garri.</p>
    <p>Ada agreed that it was.</p>
  </div>
);

export const Typeset = () => (
  <div className="ms ms--set">
    <p className="ms__running">The Morning Bus</p>
    <p className="ms__one">One</p>
    <p className="ms__first">
      The rain came early to Diobu that Tuesday, and the bus was already full. Ada stood at the door with one foot on
      the step and one foot in the road. She was past tired.
    </p>
    <p>“Enter or come down,” the conductor said, and the whole bus turned to look at her.</p>
    <p>
      She entered. Somebody’s bag of garri moved over by the width of one hand, and that was her seat. Behind her the
      road went on filling with water, and behind the water was the house, and in the house was the letter she had not
      opened.
    </p>
    <p>“Morning,” said the woman with the garri.</p>
    <p>Ada agreed that it was.</p>
    <p className="ms__folio">1</p>
  </div>
);

const ANSWERS = [
  ["Who is it for?", "anyone who left home young"],
  ["How long is it?", "62,000 words"],
  ["When do you want to hold it?", "before December"],
];

/** The planning slip clipped to the first page. */
export const PlanSlip = () => (
  <div className="ms-slip">
    <svg className="ms-slip__clip" viewBox="0 0 20 52" fill="none">
      <path d="M5 16V40a5 5 0 0 0 10 0V9a6.5 6.5 0 0 0-13 0V38" />
    </svg>
    <p className="ms-slip__head">The plan</p>
    {ANSWERS.map(([q, a]) => (
      <p key={q} className="ms-slip__row">
        {q}
        <span data-answer>{a}</span>
      </p>
    ))}
  </div>
);
