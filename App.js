import React, { useState } from 'react';

const DeadlockSystem = () => {
  const [step, setStep] = useState(1);
  const [numProcesses, setNumProcesses] = useState(3);
  const [numResources, setNumResources] = useState(3);
  const [allocation, setAllocation] = useState([]);
  const [maximum, setMaximum] = useState([]);
  const [available, setAvailable] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [result, setResult] = useState(null);
  const [animationStep, setAnimationStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    },
    maxWidth: {
      maxWidth: '1000px',
      margin: '0 auto'
    },
    header: {
      textAlign: 'center',
      marginBottom: '40px',
      color: 'white'
    },
    card: {
      background: 'white',
      borderRadius: '20px',
      padding: '30px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      marginBottom: '30px'
    },
    progressBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '40px',
      flexWrap: 'wrap'
    },
    stepCircle: (active) => ({
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      background: active ? '#4CAF50' : '#ddd',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: '18px'
    }),
    input: {
      width: '100%',
      padding: '12px',
      border: '2px solid #ddd',
      borderRadius: '8px',
      fontSize: '16px',
      marginBottom: '15px'
    },
    button: {
      width: '100%',
      padding: '15px',
      background: '#4CAF50',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '18px',
      fontWeight: 'bold',
      cursor: 'pointer',
      marginTop: '10px'
    },
    processCard: (isActive) => ({
      background: isActive ? '#e8f5e9' : '#f5f5f5',
      border: isActive ? '3px solid #4CAF50' : '2px solid #ddd',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '15px',
      transition: 'all 0.3s'
    }),
    resultCard: (isSafe) => ({
      background: isSafe ? 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)' : 'linear-gradient(135deg, #f44336 0%, #e91e63 100%)',
      color: 'white',
      borderRadius: '20px',
      padding: '40px',
      textAlign: 'center',
      marginBottom: '30px'
    }),
    sequenceStep: (active) => ({
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      background: active ? '#4CAF50' : '#ddd',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      margin: '10px',
      transition: 'all 0.5s',
      transform: active ? 'scale(1.2)' : 'scale(1)',
      boxShadow: active ? '0 10px 30px rgba(76, 175, 80, 0.5)' : 'none'
    }),
    arrow: {
      fontSize: '30px',
      color: '#666',
      margin: '0 10px'
    }
  };

  const isSafeState = (alloc, max, avail) => {
    const n = alloc.length;
    const m = avail.length;
    const work = [...avail];
    const finish = new Array(n).fill(false);
    const sequence = [];
    const need = alloc.map((row, i) => row.map((val, j) => max[i][j] - val));

    let count = 0;
    while (count < n) {
      let found = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i]) {
          if (need[i].every((n, j) => n <= work[j])) {
            for (let j = 0; j < m; j++) {
              work[j] += alloc[i][j];
            }
            finish[i] = true;
            sequence.push(i);
            found = true;
            count++;
            break;
          }
        }
      }
      if (!found) break;
    }

    return { safe: finish.every(f => f), sequence, need };
  };

  const findDeadlockedProcesses = (alloc, max, avail) => {
    const n = alloc.length;
    const work = [...avail];
    const finish = new Array(n).fill(false);
    const need = alloc.map((row, i) => row.map((val, j) => max[i][j] - val));

    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i] && need[i].every((n, j) => n <= work[j])) {
          for (let j = 0; j < work.length; j++) {
            work[j] += alloc[i][j];
          }
          finish[i] = true;
          changed = true;
        }
      }
    }

    return finish.map((f, i) => !f ? i : -1).filter(i => i !== -1);
  };

  const performRecovery = (alloc, max, avail, priorities) => {
    const deadlocked = findDeadlockedProcesses(alloc, max, avail);
    
    if (deadlocked.length === 0) return null;
    
    const sortedDeadlocked = [...deadlocked].sort((a, b) => priorities[a] - priorities[b]);
    
    for (let process of sortedDeadlocked) {
      const newAlloc = alloc.map((row, i) => 
        i === process ? row.map(() => 0) : [...row]
      );
      const newAvail = [...avail];
      for (let j = 0; j < avail.length; j++) {
        newAvail[j] += alloc[process][j];
      }
      
      const { safe, sequence } = isSafeState(newAlloc, max, newAvail);
      if (safe) {
        return {
          terminated: [process],
          newAlloc,
          newAvail,
          sequence,
          reason: `Process ${process} has lowest priority (${priorities[process]}) among deadlocked processes`
        };
      }
    }
    return null;
  };

  const analyzeSystem = () => {
    const { safe, sequence, need } = isSafeState(allocation, maximum, available);
    
    if (safe) {
      setResult({ safe: true, sequence, need, message: 'System is SAFE!' });
    } else {
      const deadlocked = findDeadlockedProcesses(allocation, maximum, available);
      const recovery = performRecovery(allocation, maximum, available, priorities);
      setResult({ safe: false, deadlocked, recovery, need, message: 'DEADLOCK DETECTED!' });
    }
    setStep(5);
  };

  const startAnimation = () => {
    setAnimationStep(0);
    setIsAnimating(true);
  };

  React.useEffect(() => {
    if (isAnimating) {
      const sequence = result?.safe ? result.sequence : result?.recovery?.sequence;
      if (sequence && animationStep < sequence.length) {
        const timer = setTimeout(() => setAnimationStep(animationStep + 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setIsAnimating(false);
      }
    }
  }, [isAnimating, animationStep, result]);

  const initializeArrays = () => {
    setAllocation(Array(numProcesses).fill().map(() => Array(numResources).fill(0)));
    setMaximum(Array(numProcesses).fill().map(() => Array(numResources).fill(0)));
    setAvailable(Array(numResources).fill(0));
    setPriorities(Array(numProcesses).fill(1));
    setStep(2);
  };

  const loadExample = (exampleNum) => {
    if (exampleNum === 1) {
      // SAFE Example
      setNumProcesses(3);
      setNumResources(3);
      setAllocation([[0,1,0],[2,0,0],[3,0,2]]);
      setMaximum([[7,5,3],[3,2,2],[9,0,2]]);
      setAvailable([3,3,2]);
      setPriorities([3,2,1]);
      setStep(2);
    } else if (exampleNum === 2) {
      // UNSAFE Example
      setNumProcesses(3);
      setNumResources(3);
      setAllocation([[1,0,1],[0,2,0],[1,0,1]]);
      setMaximum([[2,1,1],[1,3,2],[2,1,1]]);
      setAvailable([1,1,0]);
      setPriorities([4,2,1]);
      setStep(2);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        
        <div style={styles.header}>
          <h1 style={{fontSize: '48px', margin: '0 0 10px 0'}}>🔒 Deadlock Detector</h1>
          <p style={{fontSize: '18px', opacity: 0.9}}>Step-by-step deadlock analysis and recovery</p>
        </div>

        <div style={styles.card}>
          <div style={styles.progressBar}>
            {['Setup', 'Resources', 'Max Need', 'Available', 'Priority', 'Result'].map((label, idx) => (
              <div key={idx} style={{display: 'flex', alignItems: 'center', margin: '5px'}}>
                <div style={styles.stepCircle(step > idx)}>
                  {idx + 1}
                </div>
                <span style={{marginLeft: '10px', fontWeight: 'bold', color: '#333'}}>{label}</span>
                {idx < 5 && <span style={styles.arrow}>→</span>}
              </div>
            ))}
          </div>
        </div>

        {step === 1 && (
          <div style={styles.card}>
            <h2 style={{color: '#333', marginBottom: '20px'}}>Step 1: System Setup</h2>
            
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '30px', padding: '20px', background: '#e3f2fd', borderRadius: '10px'}}>
              <button onClick={() => loadExample(1)} style={{...styles.button, background: '#4CAF50', width: 'auto'}}>
                📥 Load SAFE Example
              </button>
              <button onClick={() => loadExample(2)} style={{...styles.button, background: '#f44336', width: 'auto'}}>
                📥 Load UNSAFE Example
              </button>
            </div>

            <label style={{display: 'block', fontWeight: 'bold', marginBottom: '10px'}}>
              Number of Processes
            </label>
            <input
              type="number"
              min="2"
              max="10"
              value={numProcesses}
              onChange={(e) => setNumProcesses(parseInt(e.target.value))}
              style={styles.input}
            />
            <label style={{display: 'block', fontWeight: 'bold', marginBottom: '10px', marginTop: '20px'}}>
              Number of Resource Types
            </label>
            <input
              type="number"
              min="2"
              max="10"
              value={numResources}
              onChange={(e) => setNumResources(parseInt(e.target.value))}
              style={styles.input}
            />
            <button onClick={initializeArrays} style={styles.button}>
              Next Step →
            </button>
          </div>
        )}

        {step === 2 && (
          <div style={styles.card}>
            <h2 style={{color: '#333', marginBottom: '10px'}}>Step 2: Current Allocation</h2>
            <p style={{color: '#666', marginBottom: '20px'}}>How many resources does each process currently have?</p>
            
            {allocation.map((row, i) => (
              <div key={i} style={styles.processCard(false)}>
                <h3 style={{marginBottom: '15px'}}>Process {i}</h3>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '10px'}}>
                  {row.map((val, j) => (
                    <div key={j}>
                      <label style={{fontSize: '12px', color: '#666'}}>Resource {j}</label>
                      <input
                        type="number"
                        min="0"
                        value={val}
                        onChange={(e) => {
                          const newAlloc = [...allocation];
                          newAlloc[i][j] = parseInt(e.target.value) || 0;
                          setAllocation(newAlloc);
                        }}
                        style={{...styles.input, marginBottom: '0'}}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            <button onClick={() => setStep(3)} style={styles.button}>
              Next Step →
            </button>
          </div>
        )}

        {step === 3 && (
          <div style={styles.card}>
            <h2 style={{color: '#333', marginBottom: '10px'}}>Step 3: Maximum Need</h2>
            <p style={{color: '#666', marginBottom: '20px'}}>What is the maximum resources each process will need?</p>
            
            {maximum.map((row, i) => (
              <div key={i} style={styles.processCard(false)}>
                <h3 style={{marginBottom: '15px'}}>Process {i}</h3>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '10px'}}>
                  {row.map((val, j) => (
                    <div key={j}>
                      <label style={{fontSize: '12px', color: '#666'}}>Resource {j}</label>
                      <input
                        type="number"
                        min="0"
                        value={val}
                        onChange={(e) => {
                          const newMax = [...maximum];
                          newMax[i][j] = parseInt(e.target.value) || 0;
                          setMaximum(newMax);
                        }}
                        style={{...styles.input, marginBottom: '0'}}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            <button onClick={() => setStep(4)} style={styles.button}>
              Next Step →
            </button>
          </div>
        )}

        {step === 4 && (
          <div style={styles.card}>
            <h2 style={{color: '#333', marginBottom: '10px'}}>Step 4: Available Resources</h2>
            <p style={{color: '#666', marginBottom: '20px'}}>How many resources are currently free?</p>
            
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px', marginBottom: '30px'}}>
              {available.map((val, j) => (
                <div key={j} style={{background: '#e3f2fd', padding: '20px', borderRadius: '10px'}}>
                  <label style={{fontWeight: 'bold', display: 'block', marginBottom: '10px'}}>
                    Resource {j}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={val}
                    onChange={(e) => {
                      const newAvail = [...available];
                      newAvail[j] = parseInt(e.target.value) || 0;
                      setAvailable(newAvail);
                    }}
                    style={{...styles.input, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', marginBottom: '0'}}
                  />
                </div>
              ))}
            </div>

            <h2 style={{color: '#333', marginBottom: '10px', marginTop: '30px'}}>Process Priority</h2>
            <p style={{color: '#666', marginBottom: '20px'}}>Set priority for each process (1=Low, 5=High)</p>
            
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px'}}>
              {priorities.map((val, i) => (
                <div key={i} style={{background: '#fff9c4', padding: '15px', borderRadius: '10px'}}>
                  <label style={{fontWeight: 'bold', display: 'block', marginBottom: '10px'}}>
                    Process {i}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={val}
                    onChange={(e) => {
                      const newPriority = [...priorities];
                      newPriority[i] = parseInt(e.target.value) || 1;
                      setPriorities(newPriority);
                    }}
                    style={{...styles.input, textAlign: 'center', fontSize: '18px', fontWeight: 'bold', marginBottom: '0'}}
                  />
                </div>
              ))}
            </div>
            
            <button onClick={analyzeSystem} style={{...styles.button, background: '#2196F3'}}>
              🔍 Analyze System
            </button>
          </div>
        )}

        {step === 5 && result && (
          <>
            <div style={styles.resultCard(result.safe)}>
              <div style={{fontSize: '80px'}}>{result.safe ? '✅' : '⚠️'}</div>
              <h2 style={{fontSize: '48px', margin: '20px 0'}}>{result.message}</h2>
              <p style={{fontSize: '20px'}}>
                {result.safe 
                  ? 'All processes can complete without deadlock' 
                  : 'Circular wait detected - recovery needed'}
              </p>
            </div>

            {!result.safe && result.deadlocked && result.deadlocked.length > 0 && (
              <div style={{...styles.card, background: '#ffebee', border: '3px solid #f44336'}}>
                <h3 style={{color: '#c62828', fontSize: '24px', marginBottom: '20px'}}>⚠️ Deadlocked Processes</h3>
                <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px'}}>
                  {result.deadlocked.map(p => (
                    <div key={p} style={{background: '#f44336', color: 'white', padding: '15px 25px', borderRadius: '10px', fontWeight: 'bold', fontSize: '18px'}}>
                      Process {p}
                    </div>
                  ))}
                </div>
                {result.deadlocked.map(p => (
                  <div key={p} style={{background: 'white', padding: '15px', borderRadius: '10px', marginBottom: '10px', borderLeft: '5px solid #f44336'}}>
                    <strong>Process {p}</strong> (Priority: {priorities[p]})<br/>
                    Has: {allocation[p].join(', ')} | Needs: {result.need[p].join(', ')}
                  </div>
                ))}
              </div>
            )}

            {!result.safe && result.recovery && (
              <div style={{...styles.card, background: '#fff3e0', border: '3px solid #ff9800'}}>
                <h3 style={{color: '#e65100', fontSize: '24px', marginBottom: '20px'}}>🔧 Recovery Solution</h3>
                
                <div style={{background: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px'}}>
                  <h4 style={{marginBottom: '15px', fontSize: '18px'}}>Step 1: Terminate Lowest Priority Process</h4>
                  <div style={{background: '#f44336', color: 'white', padding: '20px', borderRadius: '10px', textAlign: 'center', fontSize: '24px', fontWeight: 'bold', marginBottom: '15px'}}>
                    Process {result.recovery.terminated[0]}
                  </div>
                  <p style={{color: '#666', fontSize: '16px'}}><strong>Why?</strong> {result.recovery.reason}</p>
                </div>

                <div style={{background: 'white', padding: '20px', borderRadius: '10px', marginBottom: '15px'}}>
                  <h4 style={{marginBottom: '15px', fontSize: '18px'}}>Step 2: Resources Released</h4>
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px'}}>
                    <div style={{background: '#ffebee', padding: '15px', borderRadius: '8px', border: '2px solid #f44336'}}>
                      <strong style={{color: '#c62828', display: 'block', marginBottom: '10px'}}>❌ Before:</strong>
                      <div style={{marginTop: '10px', fontSize: '14px'}}>
                        {available.map((a, i) => (
                          <div key={i} style={{marginBottom: '5px'}}>Resource {i}: <strong>{a}</strong></div>
                        ))}
                      </div>
                    </div>
                    <div style={{background: '#e8f5e9', padding: '15px', borderRadius: '8px', border: '2px solid #4CAF50'}}>
                      <strong style={{color: '#2e7d32', display: 'block', marginBottom: '10px'}}>✅ After:</strong>
                      <div style={{marginTop: '10px', fontSize: '14px'}}>
                        {result.recovery.newAvail.map((a, i) => (
                          <div key={i} style={{marginBottom: '5px'}}>
                            Resource {i}: <strong style={{color: '#2e7d32', fontSize: '18px'}}>{a}</strong>
                            <span style={{color: '#666', fontSize: '12px', marginLeft: '5px'}}>
                              (+{a - available[i]})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{background: '#e8f5e9', padding: '15px', borderRadius: '10px', border: '2px solid #4CAF50'}}>
                  <p style={{fontSize: '16px', color: '#2e7d32', margin: 0}}>
                    <strong>✅ Step 3:</strong> Deadlock resolved! The circular wait is broken and remaining processes can now complete.
                  </p>
                </div>
              </div>
            )}

            <div style={styles.card}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap'}}>
                <h3 style={{fontSize: '24px', margin: '10px 0'}}>
                  {result.safe ? '✅ Safe Execution Sequence' : '✅ Safe Sequence After Recovery'}
                </h3>
                <button onClick={startAnimation} disabled={isAnimating} style={{...styles.button, width: 'auto', padding: '10px 20px', background: '#2196F3', margin: '10px 0'}}>
                  {isAnimating ? '▶ Playing...' : '▶ Watch Animation'}
                </button>
              </div>
              
              {(result.safe ? result.sequence : result.recovery?.sequence || []).length > 0 ? (
                <>
                  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '30px', padding: '20px', background: 'linear-gradient(135deg, #e3f2fd 0%, #e8f5e9 100%)', borderRadius: '15px'}}>
                    {(result.safe ? result.sequence : result.recovery?.sequence || []).map((p, idx) => (
                      <React.Fragment key={p}>
                        <div style={styles.sequenceStep(isAnimating && idx <= animationStep)}>
                          <div style={{fontSize: '12px'}}>Step {idx + 1}</div>
                          <div style={{fontSize: '20px'}}>P{p}</div>
                        </div>
                        {idx < (result.safe ? result.sequence : result.recovery?.sequence || []).length - 1 && (
                          <div style={{fontSize: '30px', color: isAnimating && idx < animationStep ? '#4CAF50' : '#666', fontWeight: 'bold'}}>→</div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  <div style={{marginBottom: '20px'}}>
                    <h4 style={{fontSize: '18px', marginBottom: '15px', color: '#333'}}>📋 Step-by-Step Breakdown:</h4>
                    {(result.safe ? result.sequence : result.recovery?.sequence || []).map((p, idx) => (
                      <div key={p} style={{...styles.processCard(isAnimating && idx <= animationStep), marginBottom: '10px'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <div>
                            <strong style={{fontSize: '16px'}}>Step {idx + 1}: Process {p}</strong><br/>
                            <span style={{fontSize: '14px', color: '#666'}}>
                              Needs: [{result.need[p].join(', ')}] | Releases: [{allocation[p].join(', ')}]
                            </span>
                          </div>
                          {isAnimating && idx < animationStep && (
                            <span style={{fontSize: '24px'}}>✅</span>
                          )}
                          {isAnimating && idx === animationStep && (
                            <span style={{fontSize: '24px'}}>▶️</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)', padding: '20px', borderRadius: '10px', border: '3px solid #4CAF50'}}>
                    <h4 style={{fontSize: '20px', color: '#2e7d32', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px'}}>
                      <span style={{fontSize: '30px'}}>🎉</span>
                      <span>Final Result</span>
                    </h4>
                    <p style={{marginTop: '10px', fontSize: '16px', color: '#1b5e20'}}>
                      {result.safe 
                        ? `All ${allocation.length} processes completed successfully without any deadlock!`
                        : `By terminating 1 process (Process ${result.recovery?.terminated[0]}), the remaining ${allocation.length - 1} processes completed successfully!`}
                    </p>
                  </div>
                </>
              ) : (
                <div style={{padding: '20px', background: '#ffebee', borderRadius: '10px', textAlign: 'center'}}>
                  <p style={{color: '#c62828', fontSize: '16px'}}>No safe sequence found. Recovery failed.</p>
                </div>
              )}
            </div>

            <button onClick={() => { setStep(1); setResult(null); setAnimationStep(0); setIsAnimating(false); }} style={{...styles.button, background: '#757575'}}>
              🔄 Start New Analysis
            </button>
          </>
        )}

      </div>
    </div>
  );
};

export default DeadlockSystem;