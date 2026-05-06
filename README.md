# Network Insight

`Network Insight` je frontendový prototyp analytického rozhraní pro práci s relačními strukturami, jako jsou počítačové sítě nebo service infrastruktura.

## Co ukazuje

- synchronizovaný pohled na stejná data ve `graph view`, `tree navigation`, `data grid` a `detail panelu`
- dva režimy práce: `analysis` a `edit`
- interpretaci role vybraného uzlu
- simulaci dopadu změn na sousední uzly a vztahy
- jednotný datový model pro uzly, vazby, interpretaci a simulaci

## Spuštění

```bash
npm install
npm run dev
```

## Klíčový workflow

1. Vyber uzel v levém stromu, grafu nebo gridu.
2. Vpravo se zobrazí detail uzlu a interpretace jeho role.
3. Zvol simulační scénář a sleduj blast radius v detailu i v grafu.
4. Přepni do `Edit mode` a uprav lokální stav nebo kritičnost uzlu.
