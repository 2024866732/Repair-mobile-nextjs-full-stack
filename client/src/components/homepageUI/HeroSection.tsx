import image2 from '@/assets/img/megnify-glass.webp';
import image4 from '@/assets/img/repair-by-pen.webp';
import Image from 'next/image';
import Link from 'next/link';

const HeroSection = () => {
    return (
        <div id="carouselExample" className="carousel slide">
            <div className="carousel-inner">
                {/* Slide 1 */}
                <div className="carousel-item active">
                    <div className='text-center position-relative'>
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1, width: '90%', maxWidth: '640px' }}>
                            <div className='p-3 rounded' style={{ border: '2px solid rgba(0,149,199,0.45)' }}>
                                <div style={{ background: "rgba(0,30,60,0.78)" }} className='p-4 rounded shadow'>
                                    <div className="mb-2">
                                        <span style={{ color: '#00b4d8', fontWeight: 700, fontSize: '1rem', letterSpacing: '3px', textTransform: 'uppercase' }}>HAFJET</span>
                                    </div>
                                    <h1 className='text-white' style={{ fontWeight: "900", fontSize: 'clamp(1.4rem, 4vw, 2.4rem)' }}>
                                        Trusted Phone Repairs, <span style={{ color: '#00b4d8' }}>Fast &amp; Professional</span>
                                    </h1>
                                    <p className='text-white mt-2 mb-3' style={{ opacity: 0.85, fontSize: '0.97rem' }}>
                                        Screen replacements, battery swaps, charging ports, and more — repaired by certified technicians with a 90-day warranty.
                                    </p>
                                    <div className='d-flex gap-2 justify-content-center flex-wrap'>
                                        <Link href={'/get-appointment'}>
                                            <button className="btn text-white px-4 py-2" style={{ background: '#0077b6', border: 'none', fontWeight: 600 }}>Book a Repair</button>
                                        </Link>
                                        <Link href={'/schedule'}>
                                            <button className="btn text-white px-4 py-2" style={{ background: 'transparent', border: '2px solid #00b4d8', fontWeight: 600 }}>Track Repair Status</button>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style={{ maxHeight: '600px', overflow: 'hidden' }}>
                            <Image src={image4} width={900} className="d-block w-100 object-fit-cover" alt="HAFJET phone repair technician" style={{ filter: "brightness(35%)" }} />
                        </div>
                    </div>
                </div>

                {/* Slide 2 */}
                <div className="carousel-item">
                    <div className='text-start position-relative'>
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-77%, -50%)", zIndex: 1, width: '50%', minWidth: '300px' }}>
                            <div>
                                <span style={{ color: '#00b4d8', fontWeight: 700, fontSize: '0.9rem', letterSpacing: '3px', textTransform: 'uppercase' }}>HAFJET Repair Center</span>
                                <h1 className='text-white mt-2' style={{ fontWeight: "900", fontSize: 'clamp(1.3rem, 3.5vw, 2.2rem)' }}>
                                    All Major Brands Repaired
                                </h1>
                                <p className='text-white mt-2 mb-3' style={{ opacity: 0.85 }}>
                                    iPhone, Samsung, Xiaomi, OPPO, Vivo, Google Pixel — our technicians handle them all with genuine parts and expert care.
                                </p>
                                <div className='d-flex gap-2'>
                                    <Link href={'/get-appointment'}>
                                        <button className="btn text-white px-4" style={{ background: '#0077b6', border: 'none', fontWeight: 600 }}>Book Now</button>
                                    </Link>
                                    <Link href={'/blog'}>
                                        <button className="btn text-white px-4" style={{ background: 'transparent', border: '2px solid #00b4d8', fontWeight: 600 }}>Learn More</button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div style={{ maxHeight: '600px', overflow: 'hidden' }}>
                            <Image src={image2} width={900} className="d-block w-100" alt="HAFJET phone repair service" style={{ objectFit: "cover", filter: "brightness(35%)" }} />
                        </div>
                    </div>
                </div>
            </div>

            <button className="carousel-control-prev" type="button" data-bs-target="#carouselExample" data-bs-slide="prev">
                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                <span className="visually-hidden">Previous</span>
            </button>
            <button className="carousel-control-next" type="button" data-bs-target="#carouselExample" data-bs-slide="next">
                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                <span className="visually-hidden">Next</span>
            </button>
        </div>
    )
}

export default HeroSection