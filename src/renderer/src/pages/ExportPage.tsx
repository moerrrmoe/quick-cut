import { AppHeader } from '@renderer/components/AppHeader'
import { electronService } from '@renderer/services/electronApi'
import type { EncodingProgress, PickedVideo } from '@shared/types/ipc'
import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Box, Button, LinearProgress, linearProgressClasses } from '@mui/material'
import { styled } from '@mui/material/styles';

const BorderLinearProgress = styled(LinearProgress)({
    height: 10,
    borderRadius: 5,
    [`&.${linearProgressClasses.colorPrimary}`]: {
        backgroundColor: "#100E0F",
    },
    [`& .${linearProgressClasses.bar}`]: {
        borderRadius: 5,
        backgroundColor: "#69D8D4",
    },
});

const SubProcess = ({ videos, percentage }: { videos: any[], percentage: number }) => {
    return (
        <div>
            <div>
                <div>
                    <p>{videos[0].title}</p>
                    <p>total duration: {videos.map((video) => video.metadata.duration).reduce((a, b) => a + b)}</p>
                </div>
                <div>
                    <p>{percentage}</p>
                </div>
            </div>
            <Box sx={{ width: '100%' }}>
                <BorderLinearProgress variant="determinate" value={percentage} />
            </Box>
        </div>
    )
}


interface ExportQueueState {
    queues?: {
        id: number
        title: string
        videos: PickedVideo[]
    }[]
}

function ExportPage() {
    const location = useLocation()
    const navigate = useNavigate()
    const state = (location.state as ExportQueueState | null) ?? {}
    const queues = state.queues ?? []

    const [progress, setProgress] = useState<EncodingProgress | null>(null)
    const [batchIndex, setBatchIndex] = useState(0)
    const [outputPaths, setOutputPaths] = useState<string[]>([])
    const [batchError, setBatchError] = useState<string | null>(null)
    const [isDone, setIsDone] = useState(false)
    const startedRef = useRef(false)

    useEffect(() => {
        const unsubscribe = electronService.onEncodingProgress((update) => {
            setProgress(update)
        })

        if (queues.length > 0 && !startedRef.current) {
            startedRef.current = true
            void (async () => {
                const results: string[] = []
                try {
                    for (let i = 0; i < queues.length; i++) {
                        setBatchIndex(i + 1)
                        const mergedPath = await electronService.startBatchEncode(queues[i].videos)
                        if (mergedPath) {
                            results.push(mergedPath)
                        }
                    }
                    setOutputPaths(results)
                    setIsDone(true)
                } catch (err) {
                    setBatchError(err instanceof Error ? err.message : String(err))
                }
            })()
        }

        return unsubscribe
    }, [queues])

    const overallPercent = isDone ? 100 : (progress?.overallPercent ?? 0)
    const errorMessage = batchError ?? (progress?.status === 'error' ? progress.error : undefined)
    const statusText = errorMessage
        ? `Error: ${errorMessage}`
        : isDone
          ? `Completed (${queues.length} of ${queues.length} queue${queues.length === 1 ? '' : 's'})`
          : queues.length === 0
            ? 'No queues loaded'
            : progress
              ? `Queue ${batchIndex || 1} of ${queues.length} • Job ${progress.jobIndex} of ${progress.totalJobs} — ${progress.fileName} (${Math.round(progress.fps)} fps)`
              : `Starting Queue ${batchIndex || 1} of ${queues.length}...`

    return (
        <main>
            <AppHeader title='QuickCut'></AppHeader>
            <div style={styles.container}>
                <div style={styles.overallProcess}>
                    <div style={styles.overallProcessHeader}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <h4>Export Overall Process</h4>
                            <p style={styles.overallHeaderCaption}>{statusText}</p>
                        </div>
                        <div>
                            <h3 style={styles.overallProcessPercentage}>{overallPercent}%</h3>
                        </div>
                    </div>
                    <Box sx={{ width: '100%' }}>
                        <BorderLinearProgress variant="determinate" value={overallPercent} />
                    </Box>
                    {outputPaths.length > 0 && (
                        <div style={{ marginTop: '12px', fontSize: '13px', color: '#C29F9C' }}>
                            Output: {outputPaths.join(', ')}
                        </div>
                    )}
                    {(isDone || errorMessage || queues.length === 0) && (
                        <div style={{ marginTop: '16px' }}>
                            <Button
                                variant="outlined"
                                sx={{ border: '1px solid #342F2F', color: '#C29F9C' }}
                                onClick={() => navigate('/')}
                            >
                                Back to Home
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}

const styles: Record<string, React.CSSProperties> = {
    container: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        backgroundColor: '#151314'
    },
    overallProcess: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
        width: '100%',
        backgroundColor: '#211F20',
        margin: "20px",
        padding: "20px",
        borderRadius: "10px",
        border: "1px solid #C29F9C",
        gap: "20px"
    },
    overallProcessHeader: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        gap: "10px"
    },
    overallProcessPercentage: {
        fontSize: "1.2rem",
        fontWeight: "bold",
        color: "#69D8D4"
    },
    overallHeaderCaption: {
        color: "#BB9A97",
        fontSize: "12px"
    }
}

export default ExportPage