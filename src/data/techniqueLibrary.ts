export type LibraryTechnique = {
    id: string;
    name: string;
    type: 'position' | 'submission' | 'sweep' | 'takedown' | 'escape';
    videoUrl?: string; // YouTube link
    difficulty: 'Basic' | 'Intermediate' | 'Advanced';
};

export const TECHNIQUE_LIBRARY: LibraryTechnique[] = [
    // POSITIONS
    { id: 'pos-1', name: 'Closed Guard', type: 'position', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=0nhr6fubf_d' },
    { id: 'pos-2', name: 'Mount Maintenance', type: 'position', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=Fjhpmz1ToJw' },
    { id: 'pos-3', name: 'Side Control Escape', type: 'position', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=5ALqUk9uefk' },
    { id: 'pos-4', name: 'Half Guard', type: 'position', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=f1vBIwgRScE' },
    { id: 'pos-5', name: 'De La Riva', type: 'position', difficulty: 'Intermediate', videoUrl: 'https://www.youtube.com/watch?v=HK6cw8pGq0Y' },
    { id: 'pos-6', name: 'X-Guard', type: 'position', difficulty: 'Advanced', videoUrl: 'https://www.youtube.com/watch?v=HuKAguSg09M' },
    
    // SUBMISSIONS
    { id: 'sub-1', name: 'Armbar (from Guard)', type: 'submission', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=g5e-4U20gC4' },
    { id: 'sub-2', name: 'Triangle Choke', type: 'submission', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=sO7N-p5x_j4' },
    { id: 'sub-3', name: 'Kimura', type: 'submission', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=6_2RN2_y7_g' },
    { id: 'sub-4', name: 'Rear Naked Choke', type: 'submission', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=R9lZ9sC0mGg' },
    { id: 'sub-5', name: 'Heel Hook (Inside)', type: 'submission', difficulty: 'Advanced', videoUrl: 'https://www.youtube.com/watch?v=7k9gz9O2CWE' },
    { id: 'sub-6', name: 'Guillotine', type: 'submission', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=0y0uV8D-D9w' },

    // SWEEPS
    { id: 'Sw-1', name: 'Scissor Sweep', type: 'sweep', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=2wYJ0I-XvVw' },
    { id: 'sw-2', name: 'Hip Bump Sweep', type: 'sweep', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=R0_q3_n4fB0' },
    { id: 'sw-3', name: 'Butterfly Sweep', type: 'sweep', difficulty: 'Intermediate', videoUrl: 'https://www.youtube.com/watch?v=kYpY7YQ8v30' },
    { id: 'sw-4', name: 'Berimbolo', type: 'sweep', difficulty: 'Advanced', videoUrl: 'https://www.youtube.com/watch?v=A6rFk8pUCIc' },

    // TAKEDOWNS
    { id: 'td-1', name: 'Double Leg', type: 'takedown', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=nZ31aFmSj8s' },
    { id: 'td-2', name: 'Single Leg', type: 'takedown', difficulty: 'Basic', videoUrl: 'https://www.youtube.com/watch?v=i9Yy6n-P5lM' },
    { id: 'td-3', name: 'Tomoe Nage', type: 'takedown', difficulty: 'Intermediate', videoUrl: 'https://www.youtube.com/watch?v=1xN5-N7Jp4A' },
];
