import React from 'react'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { Loader2 } from "lucide-react"
import { useGoogleLogin } from '@react-oauth/google'
import { FcGoogle } from 'react-icons/fc'

const Login = () => {
    const [state, setState] = React.useState("login")
    const [name, setName] = React.useState("")
    const [email, setEmail] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [role, setRole] = React.useState("user")
    const [isLoading, setIsLoading] = React.useState(false)
    const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)

    const { setShowLogin, axios, handleLogin } = useAppContext()

    const validatePassword = (password) => {
        if (password.length < 8) return "Password must be at least 8 characters long"
        if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter"
        if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter"
        if (!/\d/.test(password)) return "Password must contain at least one number"
        return null
    }

    // 🔥 GOOGLE LOGIN HANDLER
    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsGoogleLoading(true)
            try {
                console.log('✅ Google token received')

                // Get user info from Google
                const userInfoResponse = await fetch(
                    'https://www.googleapis.com/oauth2/v3/userinfo',
                    {
                        headers: {
                            Authorization: `Bearer ${tokenResponse.access_token}`
                        }
                    }
                )

                if (!userInfoResponse.ok) {
                    throw new Error('Failed to get user info from Google')
                }

                const googleUser = await userInfoResponse.json()
                console.log('✅ Google user:', googleUser.email)

                // Send to backend
                const { data } = await axios.post('/api/users/auth/google', {
                    email: googleUser.email,
                    name: googleUser.name,
                    googleId: googleUser.sub,
                    picture: googleUser.picture
                })

                if (data.success) {
                    handleLogin(data.token, data.user)
                    setShowLogin(false)
                    toast.success(`Welcome ${data.user.name}!`)
                } else {
                    toast.error(data.message || 'Google login failed')
                }
            } catch (error) {
                console.error('❌ Google login error:', error)
                toast.error(error.response?.data?.message || 'Google login failed')
            } finally {
                setIsGoogleLoading(false)
            }
        },
        onError: (error) => {
            console.error('❌ Google OAuth error:', error)
            toast.error('Google login cancelled or failed')
            setIsGoogleLoading(false)
        }
    })

    // EMAIL/PASSWORD LOGIN/REGISTER
    const onSubmitHandler = async (e) => {
        e.preventDefault()
        
        if (isLoading || isGoogleLoading) return

        if (state === 'register') {
            if (!name.trim()) {
                toast.error("Name is required")
                return
            }
            
            const passwordError = validatePassword(password)
            if (passwordError) {
                toast.error(passwordError)
                return
            }
        }

        setIsLoading(true)

        try {
            const payload = state === 'register' 
                ? { name: name.trim(), email: email.toLowerCase().trim(), password, role } 
                : { email: email.toLowerCase().trim(), password }

            const { data } = await axios.post(`/api/users/${state}`, payload)

            if (data.success) {
                handleLogin(data.token, data.user)
                setShowLogin(false)
                toast.success(data.message || `Welcome ${data.user.name}!`)
                
                setName("")
                setEmail("")
                setPassword("")
                setRole("user")
            } else {
                toast.error(data.message || "Something went wrong")
            }

        } catch (error) {
            console.error("Login/Register error:", error)
            const errorMessage = error.response?.data?.message || error.message || "An error occurred"
            toast.error(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    const forgotPasswordHandler = () => {
        setShowLogin(false)
        toast.error("Password reset feature coming soon!")
    }

    React.useEffect(() => {
        if (state === "login") {
            setRole("user")
        }
    }, [state])

    const isDisabled = isLoading || isGoogleLoading

    return (
        <div 
            onClick={() => !isDisabled && setShowLogin(false)} 
            className='fixed top-0 bottom-0 left-0 right-0 z-[100] flex items-center text-sm text-gray-600 bg-black/50 backdrop-blur-sm'
        >
            <form 
                onSubmit={onSubmitHandler} 
                onClick={(e) => e.stopPropagation()} 
                className="flex flex-col gap-4 m-auto items-start p-8 py-10 w-80 sm:w-[380px] text-gray-500 rounded-xl shadow-2xl border border-gray-200 bg-white"
            >
                
                <p className="text-2xl font-semibold m-auto text-gray-800">
                    <span className="text-primary">
                        {state === "register" && role === "owner" ? "Owner" : "User"}
                    </span> {state === "login" ? "Login" : "Sign Up"}
                </p>

                {/* Name */}
                {state === "register" && (
                    <div className="w-full">
                        <p className="font-medium text-gray-700">Full Name</p>
                        <input 
                            onChange={(e) => setName(e.target.value)} 
                            value={name} 
                            placeholder="Enter your full name" 
                            className="border border-gray-300 rounded w-full p-2.5 mt-1 outline-primary focus:ring-2 focus:ring-primary/20" 
                            type="text" 
                            required 
                            disabled={isDisabled}
                            minLength={2}
                        />
                    </div>
                )}

                {/* Email */}
                <div className="w-full">
                    <p className="font-medium text-gray-700">Email</p>
                    <input 
                        onChange={(e) => setEmail(e.target.value)} 
                        value={email} 
                        placeholder="Enter your email" 
                        className="border border-gray-300 rounded w-full p-2.5 mt-1 outline-primary focus:ring-2 focus:ring-primary/20" 
                        type="email" 
                        required 
                        disabled={isDisabled}
                    />
                </div>

                {/* Password */}
                <div className="w-full">
                    <p className="font-medium text-gray-700">Password</p>
                    <input 
                        onChange={(e) => setPassword(e.target.value)} 
                        value={password} 
                        placeholder={state === "register" ? "Min 8 chars, 1 uppercase, 1 number" : "Enter your password"} 
                        className="border border-gray-300 rounded w-full p-2.5 mt-1 outline-primary focus:ring-2 focus:ring-primary/20" 
                        type="password" 
                        required 
                        disabled={isDisabled}
                        minLength={8}
                    />
                    
                    {state === "login" && (
                        <p 
                            onClick={forgotPasswordHandler} 
                            className="text-xs text-primary hover:underline cursor-pointer mt-1 text-right"
                        >
                            Forgot Password?
                        </p>
                    )}
                </div>

                {/* Role Selection */}
                {state === "register" && (
                    <div className="w-full flex items-center gap-4 mt-1">
                        <p className="font-medium text-gray-700 whitespace-nowrap">Register as</p>
                        <div className="flex flex-1 gap-2">
                            <button 
                                type="button"
                                onClick={() => setRole('user')}
                                disabled={isDisabled}
                                className={`flex-1 py-2 rounded-md border font-medium transition-all ${
                                    role === 'user' 
                                    ? 'bg-primary text-white border-primary shadow-sm' 
                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                User
                            </button>
                            
                            <button 
                                type="button"
                                onClick={() => setRole('owner')}
                                disabled={isDisabled}
                                className={`flex-1 py-2 rounded-md border font-medium transition-all ${
                                    role === 'owner' 
                                    ? 'bg-primary text-white border-primary shadow-sm' 
                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                Owner
                            </button>
                        </div>
                    </div>
                )}

                {state === "register" && (
                    <p className="text-xs text-gray-500 -mt-2">
                        {role === "user" 
                            ? "📱 Users can browse and book cars" 
                            : "🚗 Owners can list and manage their cars"}
                    </p>
                )}

                {/* Submit Button */}
                <button 
                    type="submit"
                    disabled={isDisabled}
                    className="bg-primary hover:bg-blue-700 text-white w-full py-2.5 rounded-md font-medium shadow-md hover:shadow-lg mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isLoading 
                        ? (state === "register" ? "Creating Account..." : "Logging in...") 
                        : (state === "register" ? "Create Account" : "Login")
                    }
                </button>

                {/* Toggle */}
                {state === "register" ? (
                    <p className="text-center w-full mt-2">
                        Already have an account? <span onClick={() => !isDisabled && setState("login")} className={`text-primary font-medium hover:underline ${isDisabled ? 'opacity-50' : 'cursor-pointer'}`}>Login here</span>
                    </p>
                ) : (
                    <p className="text-center w-full mt-2">
                        Don't have an account? <span onClick={() => !isDisabled && setState("register")} className={`text-primary font-medium hover:underline ${isDisabled ? 'opacity-50' : 'cursor-pointer'}`}>Sign up here</span>
                    </p>
                )}

                {/* Divider */}
                <div className="relative w-full flex items-center justify-center my-2">
                    <div className="border-t border-gray-300 w-full"></div>
                    <span className="bg-white px-2 text-xs text-gray-400 absolute">OR</span>
                </div>

                {/* 🔥 GOOGLE LOGIN BUTTON */}
                <button 
                    type="button" 
                    onClick={() => handleGoogleLogin()}
                    disabled={isDisabled}
                    className="flex items-center justify-center gap-2 w-full py-2.5 border border-gray-300 rounded-md hover:bg-gray-50 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isGoogleLoading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin text-gray-600" />
                            <span className="text-gray-700 font-medium">Connecting...</span>
                        </>
                    ) : (
                        <>
                            <FcGoogle className="w-5 h-5" />
                            <span className="text-gray-700 font-medium">Continue with Google</span>
                        </>
                    )}
                </button>
            </form>
        </div>
    )
}

export default Login