// Values proposed in the input fields of the rules that need one, computed
// from the hypotheses of the selected sequent.

import {
  Formula,
  findInstanceTerm,
  freeVariablesOf,
  instantiateForPart,
  instantiateUniversal,
} from "./formulas";
import { ModalRuleName } from "./rules";
import { Sequent } from "./sequent";
import { Term, freshVariable } from "./terms";

export interface RuleInputSuggestion {
  // One value per input field, in the order of the fields of the rule.
  values: string[];
  // A complete suggestion can be confirmed as is; a partial one is a skeleton
  // to complete.
  complete: boolean;
}

const complete = (...values: string[]): RuleInputSuggestion => ({
  values,
  complete: true,
});

/** Hypotheses first, then their subformulas, without duplicates. */
const contextFormulas = (sequent: Sequent): Formula[] => {
  const seen = new Set<string>();
  return [
    ...sequent.context,
    ...sequent.context.flatMap((formula) => formula.subformulas()),
  ].filter((formula) => {
    const key = formula.toString();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const firstOf = <T>(
  formulas: Formula[],
  pick: (formula: Formula) => T | null,
): T | null => {
  for (const formula of formulas) {
    const picked = pick(formula);
    if (picked !== null) return picked;
  }
  return null;
};

export const suggestRuleInput = (
  rule: ModalRuleName,
  sequent: Sequent,
): RuleInputSuggestion | null => {
  const { context, goal } = sequent;
  const candidates = contextFormulas(sequent);

  switch (rule) {
    // A → goal among the hypotheses: suggest A.
    case "imp-elim": {
      const implication = firstOf(candidates, (formula) =>
        formula.type === "imp"
          ? instantiateForPart(formula, formula.right, goal)
          : null,
      );
      return implication ? complete(implication.left.toText()) : null;
    }

    // goal ∧ B among the hypotheses: suggest B.
    case "and-elim-left": {
      const conjunction = firstOf(candidates, (formula) =>
        formula.type === "and"
          ? instantiateForPart(formula, formula.left, goal)
          : null,
      );
      return conjunction ? complete(conjunction.right.toText()) : null;
    }

    // A ∧ goal among the hypotheses: suggest A.
    case "and-elim-right": {
      const conjunction = firstOf(candidates, (formula) =>
        formula.type === "and"
          ? instantiateForPart(formula, formula.right, goal)
          : null,
      );
      return conjunction ? complete(conjunction.left.toText()) : null;
    }

    case "or-elim": {
      const disjunction = firstOf(candidates, (formula) =>
        formula.type === "or" && !formula.equals(goal) ? formula : null,
      );
      return disjunction
        ? complete(disjunction.left.toText(), disjunction.right.toText())
        : null;
    }

    // ¬A among the hypotheses: suggest A.
    case "neg-elim": {
      const negation = firstOf(candidates, (formula) =>
        formula.type === "neg" && formula.inner.type !== "bot" ? formula : null,
      );
      return negation ? complete(negation.inner.toText()) : null;
    }

    // The bound variable, or a fresh one when it is free in Γ.
    case "forall-intro":
      if (goal.type !== "forall") return null;
      return complete(
        freshVariable(goal.variable, freeVariablesOf([...context, goal])),
      );

    // A universal hypothesis (instantiated if needed) of which the goal is an
    // instance; otherwise ∀x. goal, to edit.
    case "forall-elim": {
      const universal = firstOf(candidates, (formula) =>
        formula.type === "forall" ? instantiateUniversal(formula, goal) : null,
      );
      return universal
        ? complete(universal.toText())
        : { values: [Formula.forall("x", goal).toText()], complete: false };
    }

    // A term t such that the instance φ[t/x] is a hypothesis.
    case "exists-intro": {
      if (goal.type !== "exists") return null;
      const term = firstOf(candidates, (formula) =>
        goal.body.hasFreeVariable(goal.variable)
          ? findInstanceTerm(goal, formula)
          : null,
      );
      return term ? complete(term.toText()) : null;
    }

    // An existential hypothesis, its variable renamed if it is free in Γ or
    // in the goal (condition of the rule).
    case "exists-elim": {
      const existential = firstOf(candidates, (formula) =>
        formula.type === "exists" ? formula : null,
      );
      if (!existential) {
        return { values: ["∃x. "], complete: false };
      }
      const variable = freshVariable(
        existential.variable,
        freeVariablesOf([...context, goal, existential]),
      );
      const renamed =
        variable === existential.variable
          ? existential
          : Formula.exists(
              variable,
              existential.body.substituteVariable(
                existential.variable,
                Term.var(variable),
              ),
            );
      return complete(renamed.toText());
    }

    default:
      return null;
  }
};
