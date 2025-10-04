"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ReceiptViewer } from "./receipt-viewer"
import { Eye, FileText, Loader2 } from "lucide-react"
import type { ReceiptData } from "@/lib/ocr-service"

interface ReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  imageUrl: string
  onDataExtracted?: (data: ReceiptData) => void
  title?: string
  description?: string
}

export function ReceiptModal({ 
  isOpen, 
  onClose, 
  imageUrl, 
  onDataExtracted,
  title = "Receipt Viewer",
  description = "View and analyze receipt using OCR"
}: ReceiptModalProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [hasData, setHasData] = useState(false)

  const handleDataExtracted = (data: ReceiptData) => {
    setHasData(true)
    onDataExtracted?.(data)
  }

  const handleClose = () => {
    setHasData(false)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {title}
              </DialogTitle>
              <DialogDescription>
                {description}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              {isProcessing && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Processing...
                </Badge>
              )}
              {hasData && (
                <Badge variant="default" className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  Data Extracted
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>
        
        <div className="overflow-auto max-h-[70vh]">
          <ReceiptViewer
            imageUrl={imageUrl}
            onDataExtracted={handleDataExtracted}
            onClose={handleClose}
          />
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
          {hasData && (
            <Button onClick={handleClose}>
              Use Extracted Data
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

