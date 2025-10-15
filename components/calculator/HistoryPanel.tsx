import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trash2, Clock, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

interface HistoryEntry {
  id: string
  expression: string
  result: string
  mode: 'DEG' | 'RAD'
  createdAt: string
}

interface HistoryPanelProps {
  isOpen: boolean
  onClose: () => void
  onSelectHistory: (expression: string, result: string) => void
}

export function HistoryPanel({ isOpen, onClose, onSelectHistory }: HistoryPanelProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  const filteredHistory = history.filter(entry =>
    entry.expression.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.result.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/history?limit=100')
      
      if (!response.ok) {
        throw new Error('Failed to fetch history')
      }
      
      const data = await response.json()
      setHistory(data.history || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  const deleteEntry = async (id: string) => {
    try {
      setDeleting(id)
      
      const response = await fetch(`/api/history?id=${id}`, {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete entry')
      }
      
      setHistory(prev => prev.filter(entry => entry.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete entry')
    } finally {
      setDeleting(null)
    }
  }

  const clearAllHistory = async () => {
    if (!confirm('Are you sure you want to clear all history?')) {
      return
    }

    try {
      const response = await fetch('/api/history', {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        throw new Error('Failed to clear history')
      }
      
      setHistory([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear history')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
      return `${diffInMinutes} min ago`
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  useEffect(() => {
    if (isOpen) {
      fetchHistory()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="w-80 bg-white border-l border-gray-200 h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">History</h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllHistory}
              disabled={history.length === 0}
            >
              Clear All
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* History List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {loading && (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          )}
          
          {error && (
            <Card className="p-4 border-red-200 bg-red-50">
              <p className="text-sm text-red-600">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchHistory}
                className="mt-2"
              >
                Retry
              </Button>
            </Card>
          )}
          
          {!loading && !error && filteredHistory.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-sm">
                {searchTerm ? 'No matching calculations found' : 'No calculations yet'}
              </p>
              <p className="text-xs mt-1">
                {searchTerm ? 'Try a different search term' : 'Start calculating to see your history'}
              </p>
            </div>
          )}
          
          {!loading && !error && filteredHistory.map((entry) => (
            <Card
              key={entry.id}
              className="p-3 hover:bg-gray-50 cursor-pointer transition-colors group"
              onClick={() => onSelectHistory(entry.expression, entry.result)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-sm text-gray-900 truncate">
                    {entry.expression}
                  </div>
                  <div className="font-mono text-lg text-blue-600 font-semibold truncate">
                    = {entry.result}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-xs">
                      {entry.mode}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatDate(entry.createdAt)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteEntry(entry.id)
                  }}
                  disabled={deleting === entry.id}
                  className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3 text-red-500" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}