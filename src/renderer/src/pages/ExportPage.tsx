import { AppHeader } from '@renderer/components/AppHeader'
import React from 'react'
import { Box, LinearProgress, linearProgressClasses } from '@mui/material'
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


function ExportPage() {
    return (
        <main>
            <AppHeader title='QuickCut'></AppHeader>
            <div style={styles.container}>
                <div style={styles.overallProcess}>
                    <div style={styles.overallProcessHeader}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <h4>Export Overall Process</h4>
                            <p style={styles.overallHeaderCaption}>Job 1 of 3</p>
                        </div>
                        <div>
                            <h3 style={styles.overallProcessPercentage}>20%</h3>
                        </div>
                    </div>
                    <Box sx={{ width: '100%' }}>
                        <BorderLinearProgress variant="determinate" value={20} />
                    </Box>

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