# Exercices de déduction naturelle avec arbre de preuve

Logique propositionnelle et logique du premier ordre (règles ∀i, ∀e, ∃i, ∃e).

## Syntaxe

| | Saisie |
|---|---|
| Connecteurs | `!A`, `A & B`, `A \| B`, `A -> B`, `0` (⊥), `1` (⊤) |
| Quantificateurs | `forall x. φ`, `exists x. φ` (ou `∀x. φ`, `∃x. φ`, `forall x y. φ`) ; la portée s'étend le plus loin possible à droite |
| Prédicats | `P(x)`, `R(x, f(y))`, `x = y` ; une lettre seule comme `A` reste une variable propositionnelle |
| Termes | variables `x`, `a`… ; fonctions `f(x, y)` ; constantes `0`, `1`… ou `c()` ; `x + y`, `x * y` |

Les formules sont comparées à renommage près des variables liées : `∀x. P(x)` et `∀y. P(y)` sont égales.

## Règles du premier ordre

- **∀i** : de `Γ ⊢ φ[y/x]` on déduit `Γ ⊢ ∀x. φ`, si `y` (par défaut `x`) n'est pas libre dans `Γ`.
- **∀e** : de `Γ ⊢ ∀x. φ` on déduit `Γ ⊢ φ[t/x]` ; on saisit la formule `∀x. φ`, le terme `t` est retrouvé à partir du but.
- **∃i** : de `Γ ⊢ φ[t/x]` on déduit `Γ ⊢ ∃x. φ` ; on saisit le terme `t`.
- **∃e** : de `Γ ⊢ ∃x. φ` et `Γ, φ ⊢ ψ` on déduit `Γ ⊢ ψ`, si `x` n'est libre ni dans `Γ` ni dans `ψ` ; pour utiliser une autre variable, saisir `∃y. φ[y/x]`.

Les substitutions renomment les variables liées pour éviter toute capture. Les règles du premier ordre n'apparaissent que pour les séquents qui contiennent des prédicats ou des quantificateurs.
