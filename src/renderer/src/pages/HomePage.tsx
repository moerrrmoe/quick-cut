import { useState, type Dispatch, type FC, type SetStateAction } from 'react'
import { useNavigate } from 'react-router-dom'
import type { PickedVideo } from '@shared/types/ipc'
import { AppHeader } from '../components/AppHeader'
import { useAppInfo } from '../hooks/useAppInfo'
import { electronService } from '../services/electronApi'
import '../styles/home.css'
import { Button, Table, TableCell, TableContainer, TableHead, TableRow, TableBody } from '@mui/material'
import { Dialog, DialogTitle, DialogContent, DialogContentText } from '@mui/material'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import TuneIcon from '@mui/icons-material/Tune';

const ManageQueue = ({ open, onClose, videos, setVideos }: { open: boolean; onClose: () => void; videos: QueueVideo[]; setVideos: Dispatch<SetStateAction<QueueVideo[]>> }) => {
  const handleMoveUp = (index: number) => {
    setVideos((prev) => {
      if (index <= 0) return prev
      const newQueue = [...prev]
      const [removed] = newQueue.splice(index, 1)
      newQueue.splice(index - 1, 0, removed)
      return newQueue
    })
  }

  const handleMoveDown = (index: number) => {
    setVideos((prev) => {
      if (index >= prev.length - 1) return prev
      const newQueue = [...prev]
      const [removed] = newQueue.splice(index, 1)
      newQueue.splice(index + 1, 0, removed)
      return newQueue
    })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: styles.modalPaper
        }
      }}
    >
      <DialogTitle sx={styles.modalTitle}>
        Manage Queue
      </DialogTitle>
      <DialogContent sx={styles.modalContent}>
        <TableContainer sx={styles.modalTableContainer}>
          <Table>
            <TableHead>
              <TableRow sx={styles.modalTableHeadRow}>
                <TableCell sx={styles.modalTableHeadCell}>No</TableCell>
                <TableCell sx={styles.modalTableHeadCell}>Title</TableCell>
                <TableCell sx={styles.modalTableHeadCell}>Details</TableCell>
                <TableCell sx={styles.modalTableHeadCell}>Duration</TableCell>
                <TableCell sx={styles.modalTableHeadCell}>Size</TableCell>
                <TableCell sx={styles.modalTableHeadCell}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {
                videos.map((v, i) => (
                  <TableRow key={i} sx={styles.modalTableRow}>
                    <TableCell sx={styles.tableCell}>{i + 1}</TableCell>
                    <TableCell sx={styles.tableCell}>{v.name}</TableCell>
                    <TableCell sx={styles.tableCell}>
                      <Button variant="outlined" sx={styles.modalDetailsButton}>Details</Button>
                    </TableCell>
                    <TableCell sx={styles.tableCell}>{v.duration}</TableCell>
                    <TableCell sx={styles.tableCell}>{v.size}</TableCell>
                    <TableCell sx={styles.tableCell}>
                      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <Button variant="outlined" sx={styles.modalDeleteButton}>Delete</Button>
                        <Button disabled={i === 0} sx={styles.buttons} onClick={() => handleMoveUp(i)}>
                          <ArrowUpwardIcon sx={{ fontSize: "12px", color: i === 0 ? "#3D3637" : "#C29F9C" }} />
                        </Button>
                        <Button disabled={i === videos.length - 1} sx={styles.buttons} onClick={() => handleMoveDown(i)}>
                          <ArrowDownwardIcon sx={{ fontSize: "12px", color: i === videos.length - 1 ? "#3D3637" : "#C29F9C" }} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
    </Dialog>
  )
}

interface QueueVideo extends PickedVideo {
  size: string
  duration: string
}

interface QueueItem {
  id: number
  title: string
  quantity: number
  total_duration: number
  videos: QueueVideo[]
}

export const HomePage: FC = () => {
  const navigate = useNavigate()
  const { appInfo, error, loading } = useAppInfo()
  const [pingResult, setPingResult] = useState<string | null>(null)
  const [selectedQueueId, setSelectedQueueId] = useState<number | null>(null)
  const [mockQueues, setMockQueues] = useState<QueueItem[]>([])

  const handlePing = async (): Promise<void> => {
    const response = await electronService.ping()
    setPingResult(response)
  }

  const handlePickVideos = async (): Promise<void> => {
    const videos = await electronService.pickVideos()
    if (videos.length === 0) return
    setMockQueues((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        title: videos[0]?.name,
        quantity: videos.length,
        total_duration: Number(videos.reduce((acc, v) => acc + v.metadata.duration, 0).toFixed(2)),
        videos: videos.map((v) => ({
          ...v,
          size: '100MB',
          duration: `${v.metadata.duration.toFixed(1)}s`
        }))
      }
    ])
  }


  const handleMoveUp = (index: number) => {
    setMockQueues((prev) => {
      const newQueue = [...prev]
      const [removed] = newQueue.splice(index, 1)
      newQueue.splice(index - 1, 0, removed)
      return newQueue
    })
  }

  const handleMoveDown = (index: number) => {
    setMockQueues((prev) => {
      const newQueue = [...prev]
      const [removed] = newQueue.splice(index, 1)
      newQueue.splice(index + 1, 0, removed)
      return newQueue
    })
  }



  const handleProceed = (): void => {
    if (mockQueues.length === 0) return
    navigate('/export', { state: { queues: mockQueues } })
  }

  return (
    <main>
      <AppHeader title="QuickCut" />

      {/** video dop section */}
      <section className="dropzone">
        <h3>Drop Your Video Files Here</h3>
        <p style={{
          color: "#6C6667"
        }}>Probe keyframes, verify codec parity for lossless concatenation, and queue multi-track captures. </p>
        <Button onClick={() => handlePickVideos()} sx={{ backgroundColor: '#FFB3AD', color: '#710C15' }} className='import-button' variant="contained">Import Files</Button>
      </section>
      {/* video drop section */}
      <h2 className='queue-title'>Loaded Queue</h2>
      <section className="queue">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow >
                <TableCell sx={styles.tableCell}>No.</TableCell>
                <TableCell sx={styles.tableCell}>Title</TableCell>
                <TableCell sx={styles.tableCell}>Quantity</TableCell>
                <TableCell sx={styles.tableCell}>Duration</TableCell>
                <TableCell sx={{ ...styles.tableCell }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockQueues.map((q, i) => (
                <TableRow key={q.id}>
                  <TableCell sx={styles.tableCell}>{q.id}</TableCell>
                  <TableCell sx={styles.tableCell}>{q.title}</TableCell>
                  <TableCell sx={styles.tableCell}>{q.quantity}</TableCell>
                  <TableCell sx={styles.tableCell}>{q.total_duration}</TableCell>
                  <TableCell sx={{ ...styles.tableCell, display: "flex", alignItems: "center", gap: "4px" }}>
                    <Button sx={styles.buttons} variant='outlined' onClick={() => setSelectedQueueId(q.id)}>
                      <TuneIcon sx={{ fontSize: "12px" }} />
                      <span style={styles.buttonText}>Manage</span>
                    </Button>
                    <Button disabled={i === 0} sx={{ ...styles.buttons }} onClick={() => handleMoveUp(i)}><ArrowUpwardIcon sx={{ fontSize: "12px", color: i === 0 ? "#3D3637" : "#C29F9C" }} /></Button>
                    <Button disabled={i === mockQueues.length - 1} sx={{ ...styles.buttons }} onClick={() => handleMoveDown(i)}><ArrowDownwardIcon sx={{ fontSize: "12px", color: i === mockQueues.length - 1 ? "#3D3637" : "#C29F9C" }} /></Button>
                  </TableCell>
                  <ManageQueue
                    open={selectedQueueId === q.id}
                    onClose={() => setSelectedQueueId(null)}
                    videos={q.videos}
                    setVideos={(updater) => {
                      setMockQueues((prev) =>
                        prev.map((item) =>
                          item.id === q.id
                            ? {
                              ...item,
                              videos: typeof updater === 'function' ? updater(item.videos) : updater
                            }
                            : item
                        )
                      )
                    }}
                  />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </section>
      <section className='proceed' style={{ gap: '8px', alignItems: 'center' }}>
        <Button variant="outlined" sx={styles.buttons} onClick={() => navigate('/export')}>
          Test Export
        </Button>
        <Button
          sx={styles.proceed}
          variant="contained"
          disabled={mockQueues.length === 0}
          onClick={handleProceed}
        >
          Proceed
        </Button>
      </section>
    </main>
  )
}

const styles = {
  tableCell: {
    borderColor: "#3D3637",
    color: "#E3DEDF",

  },
  proceed: {
    backgroundColor: '#FFB3AD',
    color: '#710C15'

  },
  buttons: {
    border: "1px solid #342F2F",
    color: "#C29F9C",
    height: "25px"
  },
  buttonText: {
    fontSize: "12px",
    fontWeight: "500",
    paddingLeft: "4px",
  },
  modalPaper: {
    backgroundColor: "#1D1B1C",
    backgroundImage: "none",
    color: "#E3DEDF",
    border: "1px solid #3D3637",
    borderRadius: "10px",
  },
  modalTitle: {
    backgroundColor: "#252223",
    color: "#E3DEDF",
    borderBottom: "1px solid #3D3637",
    fontSize: "18px",
    fontWeight: 500,
    padding: "14px 20px",
  },
  modalContent: {
    backgroundColor: "#1D1B1C",
    padding: "20px !important",
  },
  modalTableContainer: {
    backgroundColor: "#151314",
    border: "1px solid #3D3637",
    borderRadius: "8px",
  },
  modalTableHeadRow: {
    backgroundColor: "#252223",
  },
  modalTableHeadCell: {
    borderColor: "#3D3637",
    color: "#C29F9C",
    fontWeight: 600,
  },
  modalTableRow: {
    "&:hover": {
      backgroundColor: "#252223",
    },
    "&:last-child td": {
      borderBottom: 0,
    },
  },
  modalDetailsButton: {
    border: "1px solid #342F2F",
    color: "#C29F9C",
    height: "25px",
    fontSize: "12px",
    fontWeight: 500,
    textTransform: "none",
    "&:hover": {
      borderColor: "#C29F9C",
      backgroundColor: "rgba(194, 159, 156, 0.08)",
    },
  },
  modalDeleteButton: {
    border: "1px solid #710C15",
    backgroundColor: "rgba(255, 179, 173, 0.12)",
    color: "#FFB3AD",
    height: "25px",
    fontSize: "12px",
    fontWeight: 500,
    textTransform: "none",
    "&:hover": {
      borderColor: "#FFB3AD",
      backgroundColor: "#FFB3AD",
      color: "#710C15",
    },
  },
}
