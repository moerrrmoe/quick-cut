import { useState, type FC } from 'react'
import { AppHeader } from '../components/AppHeader'
import { useAppInfo } from '../hooks/useAppInfo'
import { electronService } from '../services/electronApi'
import '../styles/home.css'
import { Button, Table, TableCell, TableContainer, TableHead, TableRow, TableBody } from '@mui/material'

export const HomePage: FC = () => {
  const { appInfo, error, loading } = useAppInfo()
  const [pingResult, setPingResult] = useState<string | null>(null)

  const handlePing = async (): Promise<void> => {
    const response = await electronService.ping()
    setPingResult(response)
  }

  const handlePickVideos = async (): Promise<void> => {
    const videos = await electronService.pickVideos()
    alert(JSON.stringify(videos))
  }

  const mockVideos = [
    {
      no: 1,
      title: "Video 1",
      codec: "H.264",
      resolution: "1920x1080",
      duration: "10:00"
    },
    {
      no: 2,
      title: "Video 2",
      codec: "H.264",
      resolution: "1920x1080",
      duration: "10:00"
    },
    {
      no: 3,
      title: "Video 3",
      codec: "H.264",
      resolution: "1920x1080",
      duration: "10:00"
    },
  ]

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
                <TableCell sx={styles.tableCell}>Codec</TableCell>
                <TableCell sx={styles.tableCell}>Resolution</TableCell>
                <TableCell sx={styles.tableCell}>Duration</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockVideos.map((video) => (
                <TableRow key={video.no}>
                  <TableCell sx={styles.tableCell}>{video.no}</TableCell>
                  <TableCell sx={styles.tableCell}>{video.title}</TableCell>
                  <TableCell sx={styles.tableCell}>{video.codec}</TableCell>
                  <TableCell sx={styles.tableCell}>{video.resolution}</TableCell>
                  <TableCell sx={styles.tableCell}>{video.duration}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </section>

      <section className='proceed'>
        <Button sx={styles.proceed} variant="contained">Proceed</Button>
      </section>
    </main>
  )
}

const styles = {
  tableCell: {
    borderColor: "#3D3637",
    color: "#E3DEDF"
  },
  proceed: {
    backgroundColor: '#FFB3AD',
    color: '#710C15'

  }
}
