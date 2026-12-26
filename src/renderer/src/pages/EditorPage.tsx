import React, { useEffect } from 'react'
import { AppHeader } from '@renderer/components/AppHeader'
import { Button } from '@mui/material'
import FastForwardOutlinedIcon from '@mui/icons-material/FastForwardOutlined';
import FastRewindOutlinedIcon from '@mui/icons-material/FastRewindOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import PauseIcon from '@mui/icons-material/Pause';
import { useState } from 'react';
import ContentCutOutlinedIcon from '@mui/icons-material/ContentCutOutlined';
import { useLocation } from 'react-router-dom';


function EditorPage() {
    const location = useLocation();
    const [playing, setPlaying] = useState(false);
    const state = location.state;
    const [videos, setVideos] = useState([]);

    useEffect(() => {
        if (state.videos && state.videos.length > 0) {
            setVideos(state.videos);
        }
    }, [state])

    return (
        <main className="flex flex-col h-screen w-screen">
            <AppHeader title="QuickCut - Editor" />
            <div className="flex flex-1 overflow-hidden">
                {/** TODO: Video Preview Here ***/}
            </div>
            <div style={styles.controlContainers}>
                {/** Controls and Bottom Bar Here ***/}
                <div style={styles.playbackControls}>
                    {/* Playback Controls*/}
                    <Button style={styles.controlButton} variant='outlined'><FastRewindOutlinedIcon /> </Button>
                    <Button style={styles.controlButton} variant='outlined'>
                        {playing ? <PauseIcon /> : <PlayArrowOutlinedIcon />}
                    </Button>
                    <Button style={styles.controlButton} variant='outlined'><FastForwardOutlinedIcon /> </Button>
                </div>
                <div>
                    <Button style={styles.controlButton}>
                        <ContentCutOutlinedIcon /> Split
                    </Button>
                </div>
            </div>
        </main>
    )
}

const styles: Record<string, React.CSSProperties> = {
    controlContainers: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem',
        width: '100%',
        margin: '10px',
        backgroundColor: '#211F20',
    },
    playbackControls: {
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        padding: '1rem',
    },
    controlButton: {
        backgroundColor: '#2B292A',
        border: '1px solid #393233',
    }
}

export default EditorPage