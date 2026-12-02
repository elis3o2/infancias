import { TextField, Button, Typography, Box, InputAdornment, Alert } from '@mui/material'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAddressCard, faLock } from '@fortawesome/free-solid-svg-icons'
import { useLogin } from "./useLogin"

const LoginPage = () => {
    const { username, setUsername, password, setPassword, alertOpen, handleSubmit } = useLogin()

    return (
        <Box
            component="main"
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh'
            }}
        >
            <Box 
                component='form'
                onSubmit={handleSubmit}
                sx={{
                    p: 2,
                    bgcolor: 'background.paper', 
                    boxShadow: 3, 
                    borderRadius: 4,
                    display: 'flex', 
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: '100%',
                    maxWidth: '444px',
                    gap: 2
                }}
            >
                <Typography variant='h4'>
                    Iniciar sesión
                </Typography>

                <Box sx={{ gap: 2, display: 'flex', flexDirection: 'column', width: '100%', pl: 1, pr: 1 }}>
                    <TextField
                        fullWidth
                        label='Usuario'
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder='Usuario'
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start" sx={{ mb: 1 }}>
                                        <FontAwesomeIcon icon={faAddressCard} size='1x' />
                                    </InputAdornment>
                                )
                            }
                        }}
                    />
                    <TextField
                        fullWidth
                        label='Contraseña'
                        type='password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder='Contraseña'
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start" sx={{ mb: 1 }}>
                                        <FontAwesomeIcon icon={faLock} size='1x' />
                                    </InputAdornment>
                                )
                            }
                        }}
                    />
                </Box>

                <Box>
                    <Button
                        type='submit'
                        variant='contained'
                        fullWidth
                    >
                        Ingresar
                    </Button>
                </Box>

                {alertOpen && (
                    <Alert severity="error" sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                        Usuario o contraseña incorrectos.
                    </Alert>
                )}
            </Box>
        </Box>
    );
};

export { LoginPage as Login };
