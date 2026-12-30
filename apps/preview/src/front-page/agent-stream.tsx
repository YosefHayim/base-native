import { memo } from 'react'

import words from './words.json'

const { agents } = words

// The names stand in plain text, because most companies want to be asked before
// somebody shows their logo.
export const AgentStream = memo(function AgentStream() {
  return (
    <div id="rows-agents">
      <p id="rows-agents-words">{agents.line}</p>

      <div id="rows-agents-room">
        <div className="rows-line">
          <AgentNames labelledBy="rows-agents-words" />
          {/* The same names again, so the end of the line is never seen. */}
          <AgentNames />
        </div>
      </div>
    </div>
  )
})

// A screen reader reads the names once, so only one of the two has a label.
function AgentNames({ labelledBy }: { labelledBy?: string }) {
  const isCopy = labelledBy == null

  return (
    <ul
      aria-hidden={isCopy}
      aria-labelledby={labelledBy}
      className="rows-agents"
    >
      {agents.list.map(function showAgent(name) {
        return <li key={name}>{name}</li>
      })}
    </ul>
  )
}
