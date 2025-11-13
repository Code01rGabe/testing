      init();
      window.addEventListener('resize', init);
      function draw(){
        ctx.clearRect(0,0,w,h);
        parts.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x,p.y,p.r,0,2*Math.PI);
          ctx.fillStyle = `rgba(255,255,255,${configs[i].opacity})`;
          ctx.fill();
          p.x += p.dx;
          p.y += p.dy;
          if(p.x<0||p.x>w) p.dx *= -1;
          if(p.y<0||p.y>h) p.dy *= -1;
        });
        requestAnimationFrame(draw);
      }
      draw();
