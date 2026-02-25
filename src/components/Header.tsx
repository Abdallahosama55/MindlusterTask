import React from 'react'
import SearchBar from './SearchBar'
import { Button } from './ui/button'
import { Plus } from 'lucide-react'
import { ColumnType } from '@/store/useTaskStore'

function Header({handleAddTask}: {handleAddTask: (column: ColumnType) => void}) {
  return (
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">Tasks MindLuster</h1>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <SearchBar />
            <Button onClick={() => handleAddTask("backlog")} size="sm" className="shrink-0">
              <Plus className="h-4 w-4 mr-1" />
              New
            </Button>
          </div>
        </div>
      </header>
  )
}

export default Header