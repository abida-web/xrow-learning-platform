import Editor from '@monaco-editor/react'

interface CodePlayGroundProps {
  value: string
  onChange: (value: string | undefined) => void
  language?: string
}

const CodePlayGround = ({
  value,
  onChange,
  language = 'javascript',
}: CodePlayGroundProps) => {
  return (
    <div className="w-full rounded-lg overflow-hidden border border-gray-800">
      <Editor
        height="50vh"
        language={language}
        value={value}
        theme="vs-dark"
        onChange={onChange}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          contextMenu: false,
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
        }}
      />
    </div>
  )
}

export default CodePlayGround
