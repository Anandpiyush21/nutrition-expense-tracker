import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { queryClient } from '@/lib/queryClient'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { AppToastProvider } from '@/providers/ToastProvider'
import { StorageProviderRoot } from '@/storage/StorageContext'
import { TooltipProvider } from '@/components/ui/Tooltip'
import { router } from '@/routes/router'

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StorageProviderRoot>
        <ThemeProvider>
          <TooltipProvider>
            <AppToastProvider>
              <RouterProvider router={router} />
            </AppToastProvider>
          </TooltipProvider>
        </ThemeProvider>
      </StorageProviderRoot>
    </QueryClientProvider>
  )
}

export default App
