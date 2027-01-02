import { skills } from '../content/skills.ts'
import './skills.css'

/** The roles are written out because Safari forgets them when a table is laid out as a grid. */
export function Skills({ doom }: { doom: boolean }) {
  return (
    <section className="skills wrap grid" id="skills">
      <h2 id="skills-title">{doom ? 'Technical arsenal' : 'Skills'}</h2>
      <table role="table" aria-labelledby="skills-title">
        <thead role="rowgroup" className="hidden">
          <tr role="row">
            <th role="columnheader">{doom ? 'Discipline' : 'Area'}</th>
            <th role="columnheader">{doom ? 'Instruments' : 'Tools'}</th>
            <th role="columnheader">{doom ? 'Deployed in' : 'Used in'}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {skills.map(({ area, tools, usedIn }) => (
            <tr role="row" key={area}>
              <th role="rowheader">{area}</th>
              <td role="cell">{tools}</td>
              <td role="cell">{usedIn}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
